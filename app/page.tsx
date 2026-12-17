'use client';

import { useState } from 'react';
import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react';

const categories = ['Meubles TV', 'Armoires', 'Dressings', 'Bureaux', 'Chambres à coucher', 'Cuisines', 'Tables & consoles', 'Rangement', 'Autres meubles'];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [arabic, setArabic] = useState(false);
  const t = (fr: string, ar: string) => arabic ? ar : fr;
  return <main dir={arabic ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <a className="wordmark" href="#top">BEARDY<span>MEUBLE</span></a>
      <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
        <a href="#categories">{t('Catégories','الأصناف')}</a><a href="#collection">{t('Nouveautés','وصل حديثاً')}</a><a href="#about">{t('À propos','من نحن')}</a><a href="#delivery">{t('Livraison','التوصيل')}</a>
      </nav>
      <div className="top-actions"><button className="lang" onClick={() => setArabic(!arabic)}>{arabic ? 'FR' : 'عربي'}</button><a className="bag" href="#collection" aria-label="Shopping"><ShoppingBag size={18}/></a><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>
    <section className="hero" id="top">
      <div className="hero-copy"><p className="eyebrow">{t('LE MOBILIER, AUTREMENT','أثاث بطابع مختلف')}</p><h1>BEARDY<br/><span>MEUBLE.</span></h1><p className="intro">{t('Des meubles choisis avec soin pour créer des intérieurs qui vous ressemblent.','قطع أثاث مختارة بعناية لتصنعوا مساحة تشبهكم.')}</p><a className="pill dark" href="#collection">{t('Découvrir la boutique','اكتشف المتجر')} <ArrowUpRight size={16}/></a></div>
      <div className="hero-visual"><div className="hero-note">01 / {t('LA SÉLECTION','التشكيلة')}</div><div className="hero-image" role="img" aria-label="Intérieur contemporain chaleureux"><div className="image-caption">{t('Des lignes simples.\nUne présence durable.','خطوط بسيطة.\nحضور يدوم.')}</div></div><div className="hero-index">ALGÉRIE · DZD</div></div>
    </section>
    <section className="about section" id="about"><div className="section-kicker">01 / {t('À PROPOS','من نحن')}</div><div className="about-content"><h2>{t('Un intérieur élégant commence par les bonnes pièces.','أناقة منزلك تبدأ باختيار القطع المناسبة.')}</h2><p>{t('BEARDY MEUBLE réunit une sélection de mobilier pensée pour le quotidien : des formes équilibrées, des matières chaleureuses et un style qui traverse les tendances.','تجمع BEARDY MEUBLE تشكيلة من الأثاث المصممة للحياة اليومية، بتفاصيل متوازنة وخامات دافئة وأسلوب يدوم.')}</p></div></section>
    <section className="categories section" id="categories"><div className="section-head"><div><div className="section-kicker">02 / {t('EXPLORER','اكتشف')}</div><h2>{t('Nos catégories','أصنافنا')}</h2></div><span>{t('Trouvez la pièce idéale','اعثر على القطعة المناسبة')}</span></div><div className="category-grid">{categories.map((name, i) => <a className="category-tile" href="#collection" key={name}><span>0{i+1}</span><strong>{arabic ? ['طاولات التلفاز','خزائن','غرف الملابس','مكاتب','غرف النوم','مطابخ','طاولات ووحدات','تخزين','أثاث آخر'][i] : name}</strong><ArrowUpRight size={18}/></a>)}</div></section>
    <section className="collection" id="collection"><div className="collection-head"><div><div className="section-kicker">03 / {t('LA BOUTIQUE','المتجر')}</div><h2>{t('Nouveautés','وصل حديثاً')}</h2></div><a className="pill light" href="#delivery">{t('Voir la boutique','تصفح المتجر')} <ArrowUpRight size={16}/></a></div><div className="empty-products"><div className="empty-mark">BM</div><h3>{t('La collection arrive bientôt.','التشكيلة قريباً.')}</h3><p>{t('Les produits ajoutés depuis votre espace administrateur apparaîtront ici.','المنتجات التي تضيفونها من لوحة الإدارة ستظهر هنا.')}</p></div></section>
    <section className="delivery section" id="delivery"><div className="section-kicker">04 / {t('COMMANDE & LIVRAISON','الطلب والتوصيل')}</div><div className="delivery-grid"><h2>{t('Votre prochain meuble, livré chez vous.','قطعتك القادمة تصلك حتى باب المنزل.')}</h2><div><p>{t('Commandez simplement en ligne et payez à la livraison. Nous assurons la livraison partout en Algérie.','اطلب بسهولة عبر الموقع وادفع عند الاستلام. التوصيل متوفر إلى جميع ولايات الجزائر.')}</p><span className="delivery-tag">{t('PAIEMENT À LA LIVRAISON · ALGÉRIE','الدفع عند الاستلام · الجزائر')}</span></div></div></section>
    <footer><a className="wordmark" href="#top">BEARDY<span>MEUBLE</span></a><p>© {new Date().getFullYear()} BEARDY MEUBLE</p><a href="#top">{t('Retour en haut ↑','العودة للأعلى ↑')}</a></footer>
  </main>;
}
