import type { RecordModel } from 'pocketbase';
export interface Supplier extends RecordModel { name:string; name_ar:string; slug:string; industry:string; location:string; location_ar:string; description:string; description_ar:string; capabilities:string; capabilities_ar:string; moq:number; image:string; verified:boolean; featured:boolean; business_type:string; owner:string; status:string; email:string; phone:string; requested_plan:string; active_plan:string; }
export interface Inquiry extends RecordModel { buyer:string; supplier:string; product:string; quantity:number; message:string; deadline:string; status:string; response:string; amount:number; expand?: {supplier?:Supplier; buyer?:RecordModel}; }
export interface Product extends RecordModel { supplier:string; owner:string; name:string; name_ar:string; description:string; description_ar:string; image:string; }
export const industryKeys = ['metal','textiles','packaging','food','plastics','furniture','electrical','services'] as const;
export const locations = [{en:'Cairo',ar:'القاهرة'},{en:'10th of Ramadan',ar:'العاشر من رمضان'},{en:'Alexandria',ar:'الإسكندرية'},{en:'6th of October',ar:'السادس من أكتوبر'},{en:'El Mahalla El Kubra',ar:'المحلة الكبرى'},{en:'Obour',ar:'العبور'},{en:'Damietta',ar:'دمياط'},{en:'Borg El Arab',ar:'برج العرب'}];
export const factoryImage = 'https://images.hostinger.com/7a42acf2-9485-479a-8f4e-95977bcae7e2/693e3a75-77f5-4a0d-a792-98c9907439d0.png';
export const textileImage = 'https://images.unsplash.com/photo-1697527793984-d3928f37b41e?w=1280&h=832&fit=crop&q=80';
export const packagingImage = 'https://images.unsplash.com/photo-1627006116697-7e113c20dcbd?w=1280&h=832&fit=crop&q=80';
