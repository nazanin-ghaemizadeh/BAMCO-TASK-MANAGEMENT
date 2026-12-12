(() => {
  'use strict';
  const view = document.getElementById('toolsView');
  if (!view) return;
  const photos = {
  "1": {
    "name": "جعبه ابزار چرخ‌دار W7600",
    "url": "https://www.bricodepot.es/media/catalog/product/2/7/276996190213184.jpg",
    "note": "مدل W7600 تأیید نشده"
  },
  "2": {
    "name": "جعبه بکس ۱/۲ درایو فشارقوی ۱۰ الی ۳۲ میلی‌متر تایوان",
    "url": "https://media.s-bol.com/8lPkVYmDkKD2/NPw7x2/550x591.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "3": {
    "name": "جعبه بکس ۱/۴ درایو ۴ الی ۱۴ میلی‌متر تایوان",
    "url": "https://down-id.img.susercontent.com/file/1ca4cf95fb3c00a75421c4b6a478bdfc",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "4": {
    "name": "ریل بکس ۳/۸ درایو فشارقوی ۶ الی ۲۴ میلی‌متر تایوان",
    "url": "https://images.tekton.com/assets/tekton-impact-drive-6-point-socket-set-sid91106_contents.jpg?quality=75&width=1536",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "5": {
    "name": "تبدیل ۱/۲ به ۳/۸ تایوان",
    "url": "https://shoplineimg.com/5de0dd339db3cb000aa19393/68dd0b3ab8093d00129e8811/800x.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "6": {
    "name": "تبدیل ۳/۸ به ۱/۲ تایوان",
    "url": "https://www.vardakas-tools.gr/Portals/0/Products/toptul_CAEA1216.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "7": {
    "name": "تبدیل ۳/۸ به ۱/۴ تایوان",
    "url": "https://hardwickandsons.com/cdn/shop/files/FinalM-22A1.jpg?v=1698414119&width=1445",
    "note": "نمونه مشابه؛ ساخت تایوان تأیید نشده"
  },
  "8": {
    "name": "جعبه بکس ۱/۲ درایو T20 الی T60 تایوان",
    "url": "https://i.ebayimg.com/images/g/kKwAAOSwi5NmIzRg/s-l1600.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "9": {
    "name": "جعبه بکس ۱/۲ درایو E10 الی E24 تایوان",
    "url": "https://cdn.manomano.com/pim-media/images/medium/98b2f8d1894615ca7122f6fa3a2aed8f2caa86d8.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "10": {
    "name": "سری آچار آلن شش‌گوش ۱۰ عددی تایوان",
    "url": "https://image.makewebcdn.com/makeweb/m_1920x0/IOdY4GZoE/FORCE/F131_5102__4_.jpg?v=202405291424",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "11": {
    "name": "سری آچار بکس‌ستاره‌ای ۶ الی ۲۲ میلی‌متر تایوان",
    "url": "https://tonyhome.cdn.magazord.com.br/img/2025/12/produto/715/151.png?ims=600x600",
    "note": "نوع دقیق آچار نیازمند تأیید"
  },
  "12": {
    "name": "سری آچار دوسررینگی ۶ الی ۲۲ میلی‌متر تایوان",
    "url": "https://img.drz.lazcdn.com/g/kf/Se61515789a12476ab65a07907ca5be613.jpg_720x720q80.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "13": {
    "name": "سری آچار بکس‌رینگی جغجغه‌ای ۸ الی ۲۴ میلی‌متر تایوان",
    "url": "https://down-id.img.susercontent.com/file/sg-11134201-7rdy2-md1qulbzsaev56",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "14": {
    "name": "انبر بست شیلنگ تایوان",
    "url": "https://eustools.com.my/wp-content/uploads/2024/07/8094-2.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "15": {
    "name": "دم باریک ۶ اینچ تایوان",
    "url": "https://down-ph.img.susercontent.com/file/ph-11134207-7rasm-m6wc0qzaarv969",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "16": {
    "name": "دم باریک ۸ اینچ تایوان",
    "url": "https://down-tw.img.susercontent.com/file/tw-11134207-7qul8-lhucgrpwwk2808",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "17": {
    "name": "انبر قفلی ۱۰ اینچ تایوان",
    "url": "https://down-ph.img.susercontent.com/file/ph-11134207-7rask-m7ag87vqy9ixeb",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "18": {
    "name": "خار بازکن مستقیم تایوان",
    "url": "https://static.wixstatic.com/media/5db83b_9364c5514e6e4bd1a21c59c846788def~mv2.jpg/v1/fit/w_500%2Ch_500%2Cq_90/file.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "19": {
    "name": "خار جمع‌کن مستقیم تایوان",
    "url": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/106/MTA-168277029/sata_tang-snap-ring-pliers-internal-close-straight-7-72004-sata-tools_full01.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "20": {
    "name": "سری پیچ‌گوشتی ضربه‌خور تخت و چهارسو ۷ عددی تایوان",
    "url": "https://src.discounto.de/pics/Angebote/2024/06/07/d870a6470a73623fef416e2d777826be/Durchschlag-Schraubendreher-7-tlg_original.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "21": {
    "name": "سری پیچ‌گوشتی مچی تخت و چهارسو ۲ عددی تایوان",
    "url": "https://media.tekton.com/images/product/DRV42000_1.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "22": {
    "name": "پیچ‌گوشتی T20 تایوان",
    "url": "https://mobileimages.lowes.com/productimages/46591d7b-2ac3-486d-b11e-3311ce81acce/62657586.png?size=pdhism",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "23": {
    "name": "پیچ‌گوشتی T30 تایوان",
    "url": "https://images.tekton.com/assets/tekton-screwdriver-dwt01330_angle.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "24": {
    "name": "سری آچار آلن ستاره‌ای تایوان",
    "url": "https://images.satu.kz/196399204_w1280_h640_196399204.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "25": {
    "name": "سری پیچ‌گوشتی دسته T شکل ستاره‌ای تایوان",
    "url": "https://cdn.lincos.io/p/54867.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "26": {
    "name": "سری آچار آلن شش‌گوش تایوان",
    "url": "https://www.elefantszerszam.hu/img/69983/MK-HK-010M/MK-HK-010M.webp",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "27": {
    "name": "چکش فلزی ۲۰۰ گرم",
    "url": "https://www.duratechtools.com/upload/img/2024-12/676bdc2d4bf2b_800x800.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "28": {
    "name": "چکش فلزی ۵۰۰ گرم",
    "url": "https://www.duratechtools.com/upload/img/2024-12/676bdd4bb82dc.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "29": {
    "name": "چکش فلزی ۱۰۰۰ گرم",
    "url": "https://www.toolcraft.co.za/cdn/shop/files/Real-Steel-Hammer-Machinist-1000g-Graphite-Handle_1142x1106.jpg?v=1729277287",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "30": {
    "name": "چکش فلزی ۵۰۰۰ گرم",
    "url": "https://cdn.toolmax.com.ua/products/images/kuvalda-sigma-5000g-podovzhena-fiberglasova-rukoyatka-0.jpeg?width=520",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "31": {
    "name": "چکش لاستیکی ۶۰۰ گرم",
    "url": "https://www.fargerike.no/globalassets/inriver/resources/stht1-57100_1-.jpg?factor=2&format=jpg&height=635&mode=crop&quality=80&width=600",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "32": {
    "name": "آچار چرخ چهارپر تایوان",
    "url": "https://i5.walmartimages.com/seo/Uxcell-Lug-Wrench-14-inch-Universal-4-Way-Cross-Spanner-with-0-67-0-75-0-83-0-91-Standard-Sockets_1e71bd90-5925-4c8f-8180-fbd6a9bd8238_1.96ac1081a6c481f0331c9709b5f244ae.jpeg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "33": {
    "name": "انبر پرچ تایوان",
    "url": "https://down-id.img.susercontent.com/file/0845b52fec5220a3a3e342a314d73dda",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "34": {
    "name": "میخ پرچ ۳۰۱۰ بسته ۱۵۰۰ عددی",
    "url": "https://cdn.media.halfords.com/i/washford/705091?fmt=auto&h=555&qlt=default&v=1&w=740",
    "note": "تعداد بسته تأیید نشده"
  },
  "35": {
    "name": "دریل شارژی به همراه یک مته و متعلقات رونیکس",
    "url": "https://ronixtools.com/img/media/products/rs-8619/original-638774558885384040.webp",
    "note": "مدل و تعداد متعلقات تأیید نشده"
  },
  "36": {
    "name": "بکس شارژی ۵۵۰ نیوتن‌متر رونیکس",
    "url": "https://ferreteriavidri.com/images/items/large/456902.jpg",
    "note": "نمونه رونیکس 8655؛ گشتاور ۵۵۰ نیوتن‌متر"
  },
  "37": {
    "name": "جک سوسماری ۵ تن",
    "url": "https://mail.mikels.com.mx/mikelsaj/Imagenes/Productos/GPLR-5T.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "38": {
    "name": "خرک ۶ تن",
    "url": "https://i5.walmartimages.com/seo/Big-Red-6-Ton-Jack-Stands-Double-Locking-Car-Jack-Stand-Red-1-Pair-W4602A_a9e098c6-7df3-49bb-be2a-6e94939018e2.c9689aca491215cf675a80ce66d6c33a.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "39": {
    "name": "تایلیور ۶۵ سانت تایوان",
    "url": "https://http2.mlstatic.com/D_NQ_NP_902005-MLC75681077106_042024-O-barra-desmontadora-neumaticos-de-650-mm-force-joncenter.webp",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "40": {
    "name": "تایلیور ۲۰ سانت تایوان",
    "url": "https://motor-x.pl/thumbs/600x600x1x1/images/33/9efadcc1cc75c6c9af301b646fc21e1c.webp",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "41": {
    "name": "پولی‌کش سه‌شاخ ۸ اینچ تایوان",
    "url": "https://i5.walmartimages.com/seo/Powerbuilt-8-Inch-Gear-Puller-648721_20ff9ef6-5347-4ba7-8d31-9bc7c9b892b6.97e705dc56d3385676858441719ab4f9.jpeg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "42": {
    "name": "کابل باتری به باتری",
    "url": "https://www.cdiscount.com/pdt2/1/8/5/1/700x700/auc1705913026185/rw/cables-de-demarrage-pour-batterie-de-voiture-cabl.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "43": {
    "name": "جامپ استارت باتری",
    "url": "https://image.made-in-china.com/2f0j00MsocCeHREWqp/High-Rate-20000mwh-Powerbank-Car-Battery-Jump-Starter-Pack-Kit.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "44": {
    "name": "سشوار صنعتی رونیکس",
    "url": "https://ronixtools.com/img/media/products/1102/original-638107591674090962.webp",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "45": {
    "name": "کیت کمپرس‌سنج تایوان",
    "url": "https://down-tw.img.susercontent.com/file/tw-11134207-7r98x-llodm9q2nx7t75",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "46": {
    "name": "مولتی‌متر دیجیتالی",
    "url": "https://pyrodrone.com/cdn/shop/products/5_1800x1800_346747d6-b6b3-4b82-80c7-0ae42cb78c28_700x700.jpg?v=1587747603",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "47": {
    "name": "کیت تست فشار سوخت تایوان",
    "url": "https://www.bt-ingenieros.com/14929/medidor-de-presion-de-inyeccion-gasolina.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "48": {
    "name": "دسته بکس ۳/۴ درایو ۵۰۰ میلی‌متر تایوان",
    "url": "https://item-shopping.c.yimg.jp/i/n/garagecom_t500_1_d_20230511003909",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "49": {
    "name": "سری کلاویز و حدیده ۱۲ الی ۲۴ میلی‌متر",
    "url": "https://bizweb.dktcdn.net/thumb/grande/100/272/561/products/9-1.png?v=1635992188517",
    "note": "نمونه مجموعه با بازه گسترده‌تر"
  },
  "50": {
    "name": "سری کلاویز چپ‌گرد ۵ عددی تایوان",
    "url": "https://www.jmpbonderdelen.nl/media/catalog/product/8/9/8975-linkse-tapset-grove-draad-det-2.jpg",
    "note": "نوع و تعداد دقیق نیازمند تأیید"
  },
  "51": {
    "name": "جعبه ابزار فلزی آکاردئونی سه‌طبقه",
    "url": "https://img.vevorstatic.com/us/FDSBXSGJX18IMMLQMV0/original_img-v1/portable-tool-box-m100-11.jpg?format=webp&timestamp=1734920417000",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  },
  "52": {
    "name": "انبردست قرمز",
    "url": "https://www.alternate.nl/p/600x600/1/6/KNIPEX_Kombitang_03_01_180_combinatietang%40%401441861.jpg",
    "note": "تصویر مرجع؛ مدل واقعی نیازمند تأیید"
  }
};
  const norm = s => String(s || '').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\s\u200c\u200d]+/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').toLowerCase();
  const valid = value => typeof value==='string' && value.length<=180000 && /^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
  function source(tool) {
    if(valid(tool?.photo_data))return {url:tool.photo_data,custom:true};
    const code=norm(tool?.asset_code),p=photos[code];
    if(!p||norm(tool?.name)!==norm(p.name))return null;
    return {url:new URL('assets/images/tools/'+code.padStart(2,'0')+'.webp',document.baseURI).href,backup:p.url,note:p.note};
  }
  function setImage(img,p,onFail) {
    let backup=p?.backup;
    img.onerror=()=>{
      if(backup){const next=backup;backup=null;img.src=next;return;}
      img.hidden=true;onFail?.();
    };
    img.hidden=!p;
    if(p){img.src=p.url;}else{img.removeAttribute('src');}
  }
  function formatTitle(title) {
    if(!title||title.dataset.toolTitleFormatted)return;
    const value=title.textContent;
    title.dataset.toolTitleFormatted='1';
    title.dir=/[\u0600-\u06ff]/u.test(value)?'rtl':'ltr';
    const pieces=value.split(/([A-Za-z0-9]+(?:[ ._\/+\-][A-Za-z0-9]+)*)/g);
    const fragment=document.createDocumentFragment();
    for(let i=0;i<pieces.length;i++){
      if(!pieces[i])continue;
      if(i%2){
        const latin=document.createElement('bdi');
        latin.className='tool-title-latin';latin.dir='ltr';latin.lang='en';
        latin.textContent=pieces[i];fragment.append(latin);
      }else fragment.append(document.createTextNode(pieces[i]));
    }
    title.replaceChildren(fragment);
  }
  function centerCardTitle(title) {
    if(!title)return;
    formatTitle(title);
    title.style.setProperty('text-align','center','important');
    title.style.setProperty('text-align-last','center','important');
    title.style.setProperty('align-self','stretch','important');
    title.style.setProperty('width','100%','important');
  }
  function detailHeading() {
    const heading=view.querySelector('.vehicle-panel-head h3');
    if(!heading||heading.dataset.toolDetailHeading)return;
    const prefix='محتویات و گردش قطعات · ';
    const raw=heading.textContent;
    if(!raw.startsWith(prefix))return;
    const divider=raw.lastIndexOf(' · ');
    if(divider<prefix.length)return;
    const name=raw.slice(prefix.length,divider),code=raw.slice(divider+3);
    const badge=document.createElement('span');
    badge.className='tool-detail-code';badge.textContent=code.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
    badge.setAttribute('aria-label','کد اموال '+code);
    const title=document.createElement('strong');
    title.className='tool-detail-title';title.textContent=name;formatTitle(title);
    heading.dataset.toolDetailHeading='1';
    heading.classList.add('tool-detail-heading');heading.dir='rtl';
    heading.replaceChildren(badge,title);
  }
  function add(card) {
    centerCardTitle(card.querySelector('.tool-card-head strong'));
    if(card.querySelector('.tool-photo'))return;
    const head=card.querySelector('.tool-card-head');
    const tool={asset_code:card.querySelector('.tool-card-line bdi')?.textContent,name:head?.querySelector('strong')?.textContent,photo_data:card.dataset.photo};
    const p=source(tool);
    if(!head||!p)return;
    const frame=document.createElement('span');
    frame.className='tool-photo';
    frame.title=tool.name;
    const img=document.createElement('img');
    img.alt='عکس '+tool.name;
    img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
    img.width=480;img.height=480;
    frame.append(img);head.after(frame);
    setImage(img,p,()=>{frame.remove();});
  }
  function scan(){view.querySelectorAll('.tool-card').forEach(add);detailHeading();}
  const observer=new MutationObserver(records=>{
    if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.tool-card,.vehicle-panel-head')||n.querySelector('.tool-card,.vehicle-panel-head')))))scan();
  });
  observer.observe(view,{childList:true,subtree:true});scan();
  function editorFields(tool) {
    return '<div class="tool-full-field tool-photo-editor" dir="rtl"><span>عکس ابزار</span><div class="tool-photo-editor-body"><div class="tool-photo-current"><img data-photo-preview alt="عکس فعلی ابزار" referrerpolicy="no-referrer" hidden><span data-photo-caption>عکس فعلی ابزار</span></div><div class="tool-photo-controls"><input type="file" name="toolPhotoFile" accept="image/jpeg,image/png,image/webp" aria-label="انتخاب عکس جدید" hidden><button type="button" class="ghost tool-photo-picker" data-photo-pick>انتخاب عکس جدید</button><span data-photo-filename aria-live="polite">فایلی انتخاب نشده است.</span><label class="tool-photo-reset"><input type="checkbox" name="toolPhotoReset"> بازگرداندن عکس اولیه (در صورت وجود)</label><small data-photo-message aria-live="polite"></small></div></div></div>';
  }
  async function compress(file) {
    if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)
      throw Error('عکس باید JPG، PNG یا WebP و حداکثر ۱۵ مگابایت باشد.');
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();
      await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('فایل عکس قابل خواندن نیست.'));img.src=url;});
      if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>50000000)throw Error('ابعاد عکس بیش از حد بزرگ است.');
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      for(const size of [480,360,240]){
        const ratio=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
        canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));
        canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
        ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        for(const quality of [.84,.65,.45]){
          let data=canvas.toDataURL('image/webp',quality);
          if(!data.startsWith('data:image/webp;'))data=canvas.toDataURL('image/jpeg',quality);
          if(valid(data))return data;
        }
      }
      throw Error('حجم عکس پس از فشرده‌سازی بیش از حد مجاز است.');
    }finally{URL.revokeObjectURL(url);}
  }
  function bindEditor(form,tool) {
    if(!form?.elements.toolPhotoFile)return;
    const file=form.elements.toolPhotoFile,reset=form.elements.toolPhotoReset,preview=form.querySelector('[data-photo-preview]'),message=form.querySelector('[data-photo-message]'),caption=form.querySelector('[data-photo-caption]'),filename=form.querySelector('[data-photo-filename]');
    let ticket=0;
    function show(p,label='عکس فعلی ابزار'){
      caption.textContent=p?label:'عکسی ثبت نشده است.';
      setImage(preview,p,()=>{caption.textContent='تصویر در دسترس نیست';});
    }
    const current=source(tool);
    show(current,current?.custom?'عکس فعلی ابزار':'عکس فعلی ابزار');
    form.querySelector('[data-photo-pick]').addEventListener('click',()=>file.click());
    file.addEventListener('change',async()=>{
      const n=++ticket;
      reset.checked=false;message.textContent='';
      filename.textContent=file.files[0]?.name||'فایلی انتخاب نشده است.';
      if(!file.files[0]){show(current,current?.custom?'عکس فعلی ابزار':'عکس فعلی ابزار');return;}
      try{const data=await compress(file.files[0]);if(n===ticket)show({url:data,custom:true},'پیش‌نمایش عکس جدید');}
      catch(e){if(n===ticket){message.textContent=e.message;show(current);}}
    });
    reset.addEventListener('change',()=>{
      ++ticket;file.value='';filename.textContent='فایلی انتخاب نشده است.';message.textContent='';
      show(reset.checked?source({...tool,photo_data:null}):current,reset.checked?'عکس اولیه ابزار':'عکس فعلی ابزار');
    });
  }
  async function readEditor(form) {
    const file=form.elements.toolPhotoFile?.files?.[0];
    if(file)return compress(file);
    if(form.elements.toolPhotoReset?.checked)return null;
    return undefined;
  }
  window.BamcoToolPhotos=Object.freeze({editorFields,bindEditor,readEditor});
})();
