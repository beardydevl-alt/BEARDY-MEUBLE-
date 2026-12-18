'use client';
import {useEffect,useState} from 'react';
import {ArrowRight,Search,SlidersHorizontal,ShoppingCart,Heart,House,Grid2X2,ClipboardList,UserRound,Truck,ShieldCheck,RotateCcw} from 'lucide-react';
import {supabase} from '../lib/supabase';
type Product={id:string;slug?:string;name_fr:string;name_ar:string|null;description_fr:string|null;description_ar:string|null;price:number;compare_at_price:number|null;starting_price:boolean;stock_quantity:number;images:string[];category_id:string|null;is_new:boolean};
type Category={id:string;name_fr:string;name_ar:string|null;slug:string};
export default function Home(){
 const [arabic,setArabic]=useState(false),[products,setProducts]=useState<Product[]>([]),[categories,setCategories]=useState<Category[]>([]),[search,setSearch]=useState('');
 const t=(fr:string,ar:string)=>arabic?ar:fr;
 useEffect(()=>{supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false}).limit(12).then(({data})=>setProducts(data||[]));supabase.from('categories').select('*').eq('active',true).order('sort_order').then(({data})=>setCategories(data||[]));},[]);
 const shown=products;
 const displayCats=categories.length?categories:[{id:'c1',name_fr:'Meubles TV',name_ar:'طاولات تلفاز',slug:'meubles-tv'},{id:'c2',name_fr:'Armoires',name_ar:'خزائن',slug:'armoires'},{id:'c3',name_fr:'Dressings',name_ar:'غرف ملابس',slug:'dressings'},{id:'c4',name_fr:'Bureaux',name_ar:'مكاتب',slug:'bureaux'}];
 return <main className="reference-home" dir={arabic?'rtl':'ltr'}>
  <header className="reference-header"><a className="reference-logo" href="/">BEARDY<span>MEUBLE</span></a><div className="reference-header-actions"><button className="ref-language" onClick={()=>setArabic(!arabic)}>{arabic?'FR':'عربي'}</button><a className="ref-cart-icon" href="/boutique" aria-label="Boutique"><ShoppingCart size={19}/><span>0</span></a></div></header>
  <div className="ref-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Rechercher meubles, décoration…','ابحث عن الأثاث والديكور…')}/><button aria-label="Filtres" onClick={()=>location.href='/boutique'}><SlidersHorizontal size={17}/></button></div>
  <nav className="ref-categories"><a className="selected" href="/boutique">{t('Tout','الكل')}</a>{displayCats.slice(0,7).map(c=><a key={c.id} href={'/boutique?category='+encodeURIComponent(c.slug)}>{arabic?(c.name_ar||c.name_fr):c.name_fr}</a>)}</nav>
  <section className="home-category-panel"><div className="ref-section-heading"><h2>{t('Acheter par catégorie','تسوق حسب الفئة')}</h2><a href="/boutique">{t('Toutes les catégories','كل الفئات')} <ArrowRight size={14}/></a></div><div className="home-category-grid">{displayCats.map(c=><a key={c.id} href={'/boutique?category='+encodeURIComponent(c.slug)}><span>{arabic?(c.name_ar||c.name_fr):c.name_fr}</span><ArrowRight size={15}/></a>)}</div></section>
  <section className="ref-hero"><div className="ref-hero-copy"><span>{t('BEARDY MEUBLE · COLLECTION','بيردي موبلي · التشكيلة')}</span><h1>{t('Le confort pensé pour votre intérieur.','راحة وأناقة لمساحتك.')}</h1><p>{t('Des meubles qui réunissent style, confort et fonctionnalité.','أثاث يجمع بين الأناقة والراحة والعملية.')}</p><a href="/boutique">{t('Découvrir la boutique','تسوق الآن')} <ArrowRight size={15}/></a></div><div className="ref-hero-photo" role="img" aria-label="Salon contemporain avec fauteuil vert"/></section>
  <section className="ref-popular"><div className="ref-section-heading"><h2>{t('Nos sélections','اختياراتنا')}</h2><a href="/boutique">{t('Voir tout','عرض الكل')} <ArrowRight size={14}/></a></div>
   {!products.length?<p className="ref-sample-note">{t('Aucun produit publié pour le moment.','لا توجد منتجات منشورة حالياً.')}</p>:null}
   <div className="ref-product-rail">{shown.slice(0,8).map(p=><a className="ref-product-card" href={p.slug?'/produit/'+encodeURIComponent(p.slug):'/boutique'} key={p.id}><div className="ref-product-image">{p.images?.[0]?<img src={p.images[0]} alt={p.name_fr}/>:<span>BEARDY</span>}<span className="ref-heart"><Heart size={17}/></span></div><strong>{arabic?(p.name_ar||p.name_fr):p.name_fr}</strong><b>{Number(p.price).toLocaleString('fr-DZ')} DA</b><small>{p.stock_quantity>0?t('Disponible','متوفر'):t('Indisponible','غير متوفر')}</small></a>)}</div>
  </section>
  <section className="ref-benefits"><div><ShieldCheck/><strong>{t('Qualité sélectionnée','جودة مختارة')}</strong><small>{t('Un mobilier pensé pour durer','أثاث مصمم ليدوم')}</small></div><div><Truck/><strong>{t('Livraison en Algérie','التوصيل في الجزائر')}</strong><small>{t('Selon votre wilaya','حسب ولايتك')}</small></div><div><RotateCcw/><strong>{t('Commande simple','طلب سهل')}</strong><small>{t('Paiement à la livraison','الدفع عند الاستلام')}</small></div></section>
  <footer className="ref-footer"><a href="/">BEARDY MEUBLE</a><span>© {new Date().getFullYear()} · Algérie</span><a href="https://wa.me/2135531886650" target="_blank" rel="noreferrer">WhatsApp</a></footer>
  <nav className="ref-bottom-nav"><a className="active" href="/"><House/><span>{t('Accueil','الرئيسية')}</span></a><a href="/boutique"><Grid2X2/><span>{t('Boutique','المتجر')}</span></a><a href="/boutique"><ShoppingCart/><span>{t('Commander','اطلب')}</span></a></nav>
 </main>;
}
