'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import {supabase} from '../../../lib/supabase';
type Product={id:string;slug:string;name_fr:string;name_ar:string|null;description_fr:string|null;description_ar:string|null;price:number;compare_at_price:number|null;starting_price:boolean;stock_quantity:number;images:string[];category_id:string|null;discount_starts_at?:string|null;discount_ends_at?:string|null};
export default function ProductPage(){
 const params=useParams<{slug:string}>(),[product,setProduct]=useState<Product|null>(null),[category,setCategory]=useState<any>(null),[index,setIndex]=useState(0),[arabic,setArabic]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{if(!params?.slug)return;supabase.from('products').select('*').eq('slug',params.slug).eq('active',true).single().then(async({data})=>{setProduct(data);if(data?.category_id){const c=await supabase.from('categories').select('*').eq('id',data.category_id).single();setCategory(c.data)}setLoading(false)})},[params?.slug]);
 const t=(fr:string,ar:string)=>arabic?ar:fr;
 const discount=!!product?.compare_at_price&&(!product.discount_starts_at||Date.now()>=new Date(product.discount_starts_at).getTime())&&(!product.discount_ends_at||Date.now()<=new Date(product.discount_ends_at).getTime());
 if(loading)return <main className="shop"><p>{t('Chargement…','جار التحميل…')}</p></main>;
 if(!product)return <main className="shop"><a href="/boutique">← {t('Retour à la boutique','العودة إلى المتجر')}</a><h1>{t('Produit introuvable','المنتج غير موجود')}</h1></main>;
 const name=arabic?(product.name_ar||product.name_fr):product.name_fr;
 return <main className="shop product-detail" dir={arabic?'rtl':'ltr'}>
  <header className="shop-head"><a className="wordmark" href="/">BEARDY<span>MEUBLE</span></a><div className="shop-head-actions"><button className="lang" onClick={()=>setArabic(!arabic)}>{arabic?'FR':'عربي'}</button><a href="/boutique">{t('Boutique','المتجر')}</a></div></header>
  <p className="breadcrumb"><a href="/">{t('Accueil','الرئيسية')}</a> / <a href="/boutique">{t('Boutique','المتجر')}</a> / {name}</p>
  <div className="product-detail-grid"><div className="product-gallery">{product.images?.[index]?<img className="product-main-image" src={product.images[index]} alt={name}/>:<div className="product-main-image product-placeholder">BEARDY MEUBLE</div>}{product.images?.length>1&&<div className="product-thumbs">{product.images.map((url,i)=><button key={url} className={index===i?'selected':''} onClick={()=>setIndex(i)}><img src={url} alt={name+' '+(i+1)}/></button>)}</div>}</div>
   <div className="product-detail-copy"><span className="promo-kicker">{category?(arabic?(category.name_ar||category.name_fr):category.name_fr):'BEARDY MEUBLE'}</span><h1>{name}</h1><p className="detail-price">{product.starting_price?t('À partir de ','ابتداءً من '):''}{Number(product.price).toLocaleString('fr-DZ')} DA {discount&&product.compare_at_price&&<del>{Number(product.compare_at_price).toLocaleString('fr-DZ')} DA</del>}</p><p>{arabic?(product.description_ar||product.description_fr||''):(product.description_fr||'')}</p><p className="detail-stock">{product.stock_quantity>0?t('Disponible · '+product.stock_quantity+' en stock','متوفر · المخزون '+product.stock_quantity):t('Actuellement indisponible','غير متوفر حالياً')}</p><a className="pill dark" href={'/boutique?add='+encodeURIComponent(product.slug)}>{t('Commander ce produit','اطلب هذا المنتج')}</a><div className="detail-service"><span>{t('Paiement à la livraison','الدفع عند الاستلام')}</span><span>{t('Livraison partout en Algérie','التوصيل إلى جميع الولايات')}</span><span>{t('Assistance WhatsApp','المساعدة عبر واتساب')}</span></div><a href="https://wa.me/2135531886650" target="_blank" rel="noreferrer">{t('Une question ? Contactez-nous sur WhatsApp','لديك سؤال؟ تواصل معنا عبر واتساب')}</a></div>
  </div><footer className="shop-footer"><span>BEARDY MEUBLE</span><a href="tel:+213553186650">+213 553 186 650</a><a href="https://wa.me/2135531886650" target="_blank" rel="noreferrer">WhatsApp</a></footer>
 </main>;
}
