const $ = (selector) => document.querySelector(selector);
const modal = $("#modal");
const body = $("#modal-body");
const filters = $("#filters");
const search = $("#search");
const quantityLimit = 100000000;
let options;
let searchVersion = 0;
let adminKey = "";

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content != null) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function button(label, action, className = "button") {
  const element = node("button", label, className);
  element.type = "button";
  element.addEventListener("click", action);
  return element;
}

async function api(path, { method = "GET", data, key } = {}) {
  const headers = {};
  if (data) headers["Content-Type"] = "application/json";
  if (key) headers["X-Admin-Key"] = key;
  const response = await fetch("api/" + path, { method, headers, body: data ? JSON.stringify(data) : undefined });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function open(title, ...children) {
  $("#modal-title").textContent = title;
  body.replaceChildren(...children);
  if (!modal.open) modal.showModal();
}

function addOptions(select, values) {
  for (const value of values) select.add(new Option(value, value));
}

function field(label, name, settings = {}) {
  const wrapper = node("label", label);
  const input = node(settings.tag || "input");
  input.required = true;
  input.name = name;
  for (const [key, value] of Object.entries(settings)) {
    if (key !== "tag" && key !== "values") input[key] = value;
  }
  if (settings.values) {
    input.add(new Option("Select " + label.toLowerCase(), ""));
    addOptions(input, settings.values);
  }
  wrapper.append(input);
  return wrapper;
}

function formFor(fields, label, submit) {
  const form = node("form", null, "dialog-form");
  const status = node("p", null, "form-status");
  status.setAttribute("role", "alert");
  const send = node("button", label, "button");
  send.type = "submit";
  form.append(...fields, send, status);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    send.disabled = true;
    status.textContent = "";
    try {
      await submit(Object.fromEntries(new FormData(form)));
    } catch (error) {
      status.textContent = error.message;
    } finally {
      send.disabled = false;
    }
  });
  return form;
}

function units(quantity) {
  return quantity.toLocaleString() + (quantity === 1 ? " unit" : " units");
}

function card(supplier) {
  const article = node("article", null, "card");
  const top = node("div", null, "card-top");
  const initials = supplier.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  const icon = node("span", initials, "supplier-icon");
  icon.setAttribute("aria-hidden", "true");
  const tags = node("div", null, "tags");
  if (supplier.featured) tags.append(node("span", "Featured", "tag featured"));
  if (supplier.demo) tags.append(node("span", "Demo", "tag"));
  top.append(icon, tags);
  const details = node("dl", null, "card-details");
  for (const [label, value] of [["Governorate", supplier.location], ["Minimum order", units(supplier.moq)]]) {
    const cell = node("div");
    cell.append(node("dt", label), node("dd", value));
    details.append(cell);
  }
  const meta = [supplier.category, supplier.kind, supplier.audience === "Both" ? "B2B & B2C" : supplier.audience];
  article.append(top, node("h3", supplier.name), node("p", meta.join(" · "), "card-category"),
    node("p", supplier.description, "card-description"), details,
    button("Request a quote ↗", () => quote(supplier), "button outline"));
  return article;
}

async function loadSuppliers() {
  const version = ++searchVersion;
  const params = new URLSearchParams([...new FormData(search), ...new FormData(filters)]);
  $("#results-status").textContent = "Loading suppliers…";
  try {
    const suppliers = await api("suppliers?" + params);
    if (version !== searchVersion) return;
    $("#results").replaceChildren(...suppliers.map(card));
    $("#results-status").textContent = suppliers.length
      ? `${suppliers.length} ${suppliers.length === 1 ? "supplier" : "suppliers"}`
      : "No suppliers match. Try another search or clear the filters.";
  } catch (error) {
    if (version !== searchVersion) return;
    $("#results").replaceChildren();
    $("#results-status").textContent = "Unable to load suppliers. Refresh to try again.";
  }
}

function quote(supplier) {
  const fields = [
    field("Your name", "name", { maxLength: 100 }),
    field("Email", "email", { type: "email", maxLength: 254 }),
    field("Quantity", "quantity", { type: "number", min: supplier.moq, max: quantityLimit, value: supplier.moq }),
    field("What do you need?", "details", { tag: "textarea", minLength: 10, maxLength: 1000 }),
  ];
  open("Request a quote", node("p", supplier.name + " · Minimum " + units(supplier.moq)),
    formFor(fields, "Save quote request", async (data) => {
      const lead = await api("leads", { method: "POST", data: { ...data, quantity: Number(data.quantity), supplier_id: supplier.id } });
      open("Quote request saved", node("p", `Reference #${lead.id}. Your request is in Supplya’s admin inbox for review.`),
        button("Back to directory", () => modal.close()));
    }));
}

function onboard() {
  if (!options) {
    open("List your business", node("p", "The form options could not load. Refresh and try again."));
    return;
  }
  const fields = [
    field("Business name", "name", { maxLength: 100 }),
    field("Contact email", "email", { type: "email", maxLength: 254 }),
    field("Industry", "category", { tag: "select", values: options.categories }),
    field("Governorate", "location", { tag: "select", values: options.locations }),
    field("Business type", "kind", { tag: "select", values: ["Factory", "Workshop", "Service provider"] }),
    field("Buyer type", "audience", { tag: "select", values: ["B2B", "B2C", "Both"] }),
    field("Minimum order", "moq", { type: "number", min: 1, max: quantityLimit, value: 1 }),
    field("Capabilities", "description", { tag: "textarea", minLength: 15, maxLength: 500 }),
  ];
  open("List your business", node("p", "Listings appear in the directory after admin approval."),
    formFor(fields, "Submit for review", async (data) => {
      await api("suppliers", { method: "POST", data: { ...data, moq: Number(data.moq) } });
      open("Listing submitted", node("p", "Your business is waiting for review."),
        button("Done", () => modal.close()));
    }));
}

function adminRecords(title, records, resource, statuses) {
  const section = node("section", null, "admin-section");
  section.append(node("h3", title));
  if (!records.length) section.append(node("p", "No records yet."));
  for (const record of records) {
    const row = node("article", null, "admin-row");
    const state = node("span", record.status, "tag");
    const select = node("select");
    select.setAttribute("aria-label", "New status for " + record.name);
    addOptions(select, statuses);
    select.value = record.status;
    const message = node("p", null, "form-status");
    message.setAttribute("role", "status");
    const save = button("Save status", async () => {
      save.disabled = true;
      message.textContent = "";
      try {
        const result = await api("admin/" + resource + "/" + record.id, {
          method: "PATCH", key: adminKey, data: { status: select.value }
        });
        state.textContent = result.status;
        message.textContent = "Saved.";
        if (resource === "suppliers") loadSuppliers();
      } catch (error) {
        message.textContent = error.message;
      } finally {
        save.disabled = false;
      }
    }, "button outline");
    const summary = resource === "suppliers"
      ? `${record.category} · ${record.location} · ${record.email}`
      : `${record.supplier} · ${units(record.quantity)} · ${record.email}`;
    const control = node("div", null, "admin-control");
    control.append(select, save);
    const heading = node("div", null, "admin-heading");
    heading.append(node("strong", record.name), state);
    row.append(heading, node("p", summary, "muted"), node("p", record.description || record.details), control, message);
    section.append(row);
  }
  return section;
}

function admin() {
  open("Admin demo", node("p", "For the default local setup, use the key supplya-demo."),
    formFor([field("Admin key", "key", { type: "password", autocomplete: "off" })], "Open admin inbox", async ({ key }) => {
      const overview = await api("admin/overview", { key });
      if (!modal.open) return;
      adminKey = key;
      open("Admin inbox",
        adminRecords("Supplier listings", overview.suppliers, "suppliers", ["pending", "approved", "rejected"]),
        adminRecords("Quote requests", overview.leads, "leads", ["new", "qualified", "closed"]));
    }));
}

document.querySelectorAll("[data-open]").forEach((trigger) => {
  trigger.addEventListener("click", trigger.dataset.open === "supplier" ? onboard : admin);
});
$("#close").addEventListener("click", () => modal.close());
modal.addEventListener("close", () => { adminKey = ""; });
search.addEventListener("submit", (event) => {
  event.preventDefault();
  loadSuppliers();
  $("#directory").scrollIntoView();
});
filters.addEventListener("change", loadSuppliers);
$("#clear-filters").addEventListener("click", () => { filters.reset(); $("#query").value = ""; loadSuppliers(); });

api("options").then((result) => {
  options = result;
  addOptions(filters.elements.category, options.categories);
  addOptions(filters.elements.location, options.locations);
}).catch(() => {});
loadSuppliers();
