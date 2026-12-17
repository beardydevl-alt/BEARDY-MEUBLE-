'use client';
import {useEffect,useMemo,useState} from 'react';
import {ArrowUpRight,Menu,ShoppingBag,X} from 'lucide-react';
import {supabase} from '../lib/supabase';
type Product={id:string;slug?:string;name_fr:string;name_ar:string|null;description_fr:string|null;description_ar:string|null;price:number;compare_at_price:number|null;starting_price:boolean;stock_quantity:number;images:string[];category_id:string|null;is_new:boolean};
type Category={id:string;name_fr:string;name_ar:string|null;slug:string};
export default function Home(){
 const [menuOpen,setMenuOpen]=useState(false),[arabic,setArabic]=useState(false),[products,setProducts]=useState<Product[]>([]),[categories,setCategories]=useState<Category[]>([]);
 const t=(fr:string,ar:string)=>arabic?ar:fr;
 useEffect(()=>{supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false}).limit(8).then(({data})=>setProducts(data||[]));supabase.from('categories').select('*').eq('active',true).order('sort_order').then(({data})=>setCategories(data||[]));},[]);
 const catalogueFallback:Product[]=[
  {id:'featured-1',name_fr:'SÉRIE PRESTIGE — Bureau Exécutif Direction',name_ar:'سلسلة بريستيج — مكتب تنفيذي',description_fr:null,description_ar:null,price:125000,compare_at_price:null,starting_price:false,stock_quantity:0,images:[],category_id:null,is_new:true},
  {id:'featured-2',name_fr:'SÉRIE ATELIER — Table de Conférence',name_ar:'سلسلة أتيلييه — طاولة اجتماعات',description_fr:null,description_ar:null,price:11000,compare_at_price:null,starting_price:false,stock_quantity:0,images:[],category_id:null,is_new:true},
  {id:'featured-3',name_fr:'SÉRIE ÉLÉGANCE — Table Basse de Réception',name_ar:'سلسلة إليغانس — طاولة استقبال منخفضة',description_fr:null,description_ar:null,price:123000,compare_at_price:null,starting_price:false,stock_quantity:0,images:[],category_id:null,is_new:true},
  {id:'featured-4',name_fr:'ESPACE VERRE — Ensemble de Bureau Moderne',name_ar:'إيسباس فير — طقم مكتب عصري',description_fr:null,description_ar:null,price:165000,compare_at_price:null,starting_price:false,stock_quantity:0,images:[],category_id:null,is_new:true}
 ];
 const visualProducts:Product[]=[
  {...catalogueFallback[0],description_fr:'Bureau de direction au style contemporain, finition bois noyer et base noire. Une pièce forte pour un espace professionnel élégant.',description_ar:'مكتب مدير بتصميم عصري ولمسة خشب الجوز مع قاعدة سوداء، لمساحة عمل أنيقة.',images:['https://image.made-in-china.com/365f3j00bshQPkerafqp/-.webp']},
  {...catalogueFallback[1],description_fr:'Grande table de réunion au plateau épuré, pensée pour les espaces de travail et les réunions professionnelles.',description_ar:'طاولة اجتماعات واسعة بتصميم بسيط، مناسبة للمكاتب والاجتماعات المهنية.',images:['https://s.alicdn.com/@sc04/kf/Ha87b6150ac5e4bfabaec557f5f98260em/2025-Premium-Tailored-Elegance-Office-Meeting-Furniture-Plate-Type-Conference-Table-and-Chairs-Set-for-6-20-Seats.jpg']},
  {...catalogueFallback[2],description_fr:'Table basse de réception aux lignes douces et finition chaleureuse, idéale pour un espace d’accueil.',description_ar:'طاولة استقبال منخفضة بخطوط ناعمة ولمسة دافئة، مثالية لمساحة الاستقبال.',images:['https://www.monbureau.ch/c/468-medium_default/table-basse-moderne.jpg']},
  {...catalogueFallback[3],description_fr:'Bureau contemporain avec plateau en verre et structure légère pour un intérieur professionnel lumineux.',description_ar:'مكتب عصري بسطح زجاجي وهيكل أنيق لمساحة عمل مشرقة.',images:['https://www.burolia.fr/images/products/bureaux-etner-2662z.jpg']}
 ];
 const categoryFallback:Category[]=[
  {id:'cat-1',name_fr:'Bureaux de direction',name_ar:'مكاتب المديرين',slug:'bureaux-direction'},
  {id:'cat-2',name_fr:'Tables de conférence',name_ar:'طاولات الاجتماعات',slug:'tables-conference'},
  {id:'cat-3',name_fr:'Tables basses & réception',name_ar:'طاولات منخفضة واستقبال',slug:'tables-basses'},
  {id:'cat-4',name_fr:'Bureaux en verre',name_ar:'مكاتب زجاجية',slug:'bureaux-verre'},
  {id:'cat-5',name_fr:'Armoires & rangement',name_ar:'خزائن وتخزين',slug:'armoires-rangement'},
  {id:'cat-6',name_fr:'Chaises & fauteuils',name_ar:'كراسي ومقاعد',slug:'chaises-fauteuils'},
  {id:'cat-7',name_fr:'Salons & canapés',name_ar:'صالونات وأرائك',slug:'salons-canapes'},
  {id:'cat-8',name_fr:'Chambres à coucher',name_ar:'غرف النوم',slug:'chambres'},
  {id:'cat-9',name_fr:'Meubles TV & consoles',name_ar:'طاولات تلفاز وكونسول',slug:'meubles-tv'}
 ];
 const displayCategories=categories.length?categories:categoryFallback;
 const featured=useMemo(()=>products.length?products.slice(0,4):visualProducts,[products]);
 return <main dir={arabic?'rtl':'ltr'}>
 <header className="topbar"><a className="wordmark" href="#top">BEARDY<span>MEUBLE</span></a><nav className={menuOpen?'nav nav-open':'nav'}><a href="#categories">{t('Catégories','الأصناف')}</a><a href="#collection">{t('Nouveautés','وصل حديثاً')}</a><a href="#about">{t('À propos','من نحن')}</a><a href="#delivery">{t('Livraison','التوصيل')}</a></nav><div className="top-actions"><button className="lang" onClick={()=>setArabic(!arabic)}>{arabic?'FR':'عربي'}</button><a className="bag" href="/boutique" aria-label="Boutique"><ShoppingBag size={18}/></a><button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen?<X/>:<Menu/>}</button></div></header>
 <section className="hero" id="top"><div className="hero-copy"><p className="eyebrow">{t('LE MOBILIER, AUTREMENT','أثاث بطابع مختلف')}</p><h1>BEARDY<br/><span>MEUBLE.</span></h1><p className="intro">{t('Des meubles choisis avec soin pour créer des intérieurs qui vous ressemblent.','قطع أثاث مختارة بعناية لتصنعوا مساحة تشبهكم.')}</p><a className="pill dark" href="/boutique">{t('Découvrir la boutique','اكتشف المتجر')} <ArrowUpRight size={16}/></a></div><div className="hero-visual"><div className="hero-note">01 / {t('LA SÉLECTION','التشكيلة')}</div><div className="hero-image" role="img" aria-label="Intérieur contemporain chaleureux"><div className="image-caption">{t('Des lignes simples.\nUne présence durable.','خطوط بسيطة.\nحضور يدوم.')}</div></div><div className="hero-index">ALGÉRIE · DZD</div></div></section>
 <section className="shop-promo" aria-label="Découvrir la boutique">
  <div className="shop-promo-image" role="img" aria-label="Salon contemporain avec mobilier design"></div>
  <div className="shop-promo-copy">
   <span className="promo-kicker">{t('LA COLLECTION BEARDY MEUBLE','تشكيلة بيردي موبلي')}</span>
   <h2>{t('Trouvez la pièce qui change tout.','اكتشف القطعة التي تصنع الفرق.')}</h2>
   <p>{t('Explorez notre sélection de meubles pour chaque espace. Des pièces choisies pour allier confort, fonctionnalité et élégance.','اكتشف مجموعتنا من الأثاث لكل مساحة، قطع تجمع بين الراحة والعملية والأناقة.')}</p>
   <a className="pill dark" href="/boutique">{t('Entrer dans la boutique','تسوق الآن')} <ArrowUpRight size={16}/></a>
  </div>
 </section>
 <section className="shop-benefits" aria-label="Services BEARDY MEUBLE">
  <div><span>01</span><strong>{t('Sélection mobilier','تشكيلة أثاث')}</strong><small>{t('Pour chaque intérieur','لكل منزل')}</small></div>
  <div><span>02</span><strong>{t('Livraison en Algérie','التوصيل في الجزائر')}</strong><small>{t('Partout au pays','إلى جميع الولايات')}</small></div>
  <div><span>03</span><strong>{t('Paiement à la livraison','الدفع عند الاستلام')}</strong><small>{t('Simple et sécurisé','سهل وآمن')}</small></div>
 </section>
 <section className="about section" id="about"><div className="section-kicker">01 / {t('À PROPOS','من نحن')}</div><div className="about-content"><h2>{t('Un intérieur élégant commence par les bonnes pièces.','أناقة منزلك تبدأ باختيار القطع المناسبة.')}</h2><p>{t('BEARDY MEUBLE réunit une sélection de mobilier pensée pour le quotidien : des formes équilibrées, des matières chaleureuses et un style qui traverse les tendances.','تجمع BEARDY MEUBLE تشكيلة من الأثاث المصممة للحياة اليومية، بتفاصيل متوازنة وخامات دافئة وأسلوب يدوم.')}</p></div></section>
 <section className="categories section" id="categories"><div className="section-head"><div><div className="section-kicker">02 / {t('EXPLORER','اكتشف')}</div><h2>{t('Nos catégories','أصنافنا')}</h2></div><span>{t('Trouvez la pièce idéale','اعثر على القطعة المناسبة')}</span></div><div className="category-grid">{displayCategories.map((c,i)=><a className="category-tile" href={'/boutique?category='+encodeURIComponent(c.slug)} key={c.id}><span>{String(i+1).padStart(2,'0')}</span><strong>{arabic?(c.name_ar||c.name_fr):c.name_fr}</strong><ArrowUpRight size={18}/></a>)}</div></section>
 <section className="collection" id="collection"><div className="collection-head"><div><div className="section-kicker">03 / {t('LA BOUTIQUE','المتجر')}</div><h2>{t('Nouveautés','وصل حديثاً')}</h2></div><a className="pill light" href="/boutique">{t('Voir toute la boutique','تصفح المتجر')} <ArrowUpRight size={16}/></a></div>
 {featured.length?<div className="home-products">{featured.map(p=><a className="home-product" href={p.slug?'/produit/'+encodeURIComponent(p.slug):'/boutique'} key={p.id}>{p.images?.[0]?<img src={p.images[0]} alt={p.name_fr} loading="lazy"/>:<div className="home-product-placeholder"><span>BEARDY MEUBLE</span></div>}<div className="home-product-meta"><strong>{arabic?(p.name_ar||p.name_fr):p.name_fr}</strong><span>{p.price.toLocaleString('fr-DZ')} DA</span></div><small>{p.id.startsWith('featured-')?t('Modèle illustratif · Disponibilité à confirmer','صورة توضيحية · يرجى تأكيد التوفر'):p.stock_quantity>0?t('Disponible','متوفر'):t('Indisponible','غير متوفر')}</small></a>)}</div>:<div className="empty-products"><div className="empty-mark">BM</div><h3>{t('Les nouveautés arrivent bientôt.','المنتجات الجديدة قريباً.')}</h3><p>{t('Les produits publiés depuis votre administration apparaîtront ici automatiquement.','المنتجات المنشورة من لوحة الإدارة ستظهر هنا تلقائياً.')}</p></div>}</section>
 <section className="delivery section" id="delivery"><div className="section-kicker">04 / {t('COMMANDE & LIVRAISON','الطلب والتوصيل')}</div><div className="delivery-grid"><h2>{t('Votre prochain meuble, livré chez vous.','قطعتك القادمة تصلك حتى باب المنزل.')}</h2><div><p>{t('Commandez simplement en ligne et payez à la livraison. Nous assurons la livraison partout en Algérie.','اطلب بسهولة عبر الموقع وادفع عند الاستلام. التوصيل متوفر إلى جميع ولايات الجزائر.')}</p><span className="delivery-tag">{t('PAIEMENT À LA LIVRAISON · ALGÉRIE','الدفع عند الاستلام · الجزائر')}</span></div></div></section>
 <footer><a className="wordmark" href="#top">BEARDY<span>MEUBLE</span></a><p>© {new Date().getFullYear()} BEARDY MEUBLE</p><a href="#top">{t('Retour en haut ↑','العودة للأعلى ↑')}</a></footer><div className="floating-contact" aria-label="Contact BEARDY MEUBLE"><a href="https://wa.me/2135531886650" target="_blank" rel="noreferrer" aria-label="WhatsApp">WA</a><a href="tel:+213553186650" aria-label="Appeler">TEL</a></div></main>;
}
