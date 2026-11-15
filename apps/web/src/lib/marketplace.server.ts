import type { Supplier, Product } from '@/lib/marketplace';
async function publicRecords<T>(collection:string, query:Record<string,string>={}) {
 const items:T[]=[];
 for(let page=1; ;page++){
  const params=new URLSearchParams({perPage:'100',page:String(page),...query});
  const response=await fetch(`${process.env.POCKETBASE_URL || 'http://localhost:8090'}/api/collections/${collection}/records?${params}`);
  if(!response.ok)throw new Error(`Marketplace unavailable: ${response.status} ${response.statusText}`);
  const result=await response.json() as {items:T[];totalPages:number};items.push(...result.items);
  if(page>=result.totalPages||result.items.length===0)break;
 }
 return items;
}
export async function getSuppliers(){return publicRecords<Supplier>('suppliers',{sort:'-featured,name'});}
export async function getSupplier(slug:string){return (await getSuppliers()).find(s=>s.slug===slug);}
export async function getProductsForSupplier(id:string){if(!/^[a-z0-9]{15}$/.test(id))return [];return publicRecords<Product>('supplier_products',{filter:`supplier = '${id}'`});}
