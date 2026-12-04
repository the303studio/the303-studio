/* THE303 STUDIO / V68-01 · consent-aware Meta Pixel + GA4.
   Both libraries are loaded only after opt-in on the official production domain.
   GA4 uses a single direct Google tag (G-ID); no separate GTM container snippet.
   Clicks measure intent, not completed inquiries or bookings.
*/
(()=>{'use strict';
  const PIXEL_ID='1196231459601691';
  const GA_ID='G-6MX06JW26K';
  const STORE_KEY='the303-analytics-ads-consent-v2';
  const LEGACY_KEY='the303-meta-ads-consent-v1';
  const GA_DISABLE='ga-disable-'+GA_ID;
  const LIVE_HOSTS=new Set(['the303studio.kr','www.the303studio.kr']);
  const isLive=LIVE_HOSTS.has(location.hostname.toLowerCase());
  const params=new URLSearchParams(location.search);
  const isEditor=params.get('editor')==='on'||params.get('gallery-preview')==='on'||params.get('demo')==='1';
  let choice=null, loaded=false, gaLoaded=false, bannerSizeObserver=null;
  window[GA_DISABLE]=true;
  try {
    const saved=localStorage.getItem(STORE_KEY);
    if(saved==='granted'||saved==='denied')choice=saved;
    else if(localStorage.getItem(LEGACY_KEY)==='denied')choice='denied';
  }catch(e){}
  const save=(value)=>{choice=value;try{localStorage.setItem(STORE_KEY,value);localStorage.setItem(LEGACY_KEY,value)}catch(e){}};
  function loadGA(){
    if(gaLoaded||!isLive||isEditor||choice!=='granted')return;
    gaLoaded=true;
    window[GA_DISABLE]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(tag);
  }
  function loadTracking(){loadMeta();loadGA();}
  function loadMeta(){
    if(loaded||!isLive||choice!=='granted')return;
    loaded=true;
    /* Standard Meta Pixel bootstrap, loaded only after explicit consent. */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
      t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init',PIXEL_ID);
    window.fbq('track','PageView');
  }
  function clearTrackingCookies(){
    const gaNames=document.cookie.split(';').map(part=>part.trim().split('=')[0]).filter(name=>name==='_ga'||name.startsWith('_ga_'));
    [...new Set(['_fbp','_fbc','_ga','_ga_'+GA_ID.slice(2),...gaNames])].forEach(name=>{
      const hostname=location.hostname;const domains=['',hostname,'.'+hostname,'.the303studio.kr'];
      domains.forEach(domain=>{
        document.cookie=name+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax'+(domain?'; domain='+domain:'');
      });
    });
  }
  function closeBanner(){
    bannerSizeObserver?.disconnect();bannerSizeObserver=null;
    document.getElementById('the303-meta-consent')?.remove();
    document.body.style.removeProperty('--the303-consent-height');
  }
  function setChoice(value){
    const wasActive=loaded||gaLoaded;
    save(value);
    closeBanner();
    if(value==='granted')loadTracking();
    else {
      window[GA_DISABLE]=true;
      if(loaded){try{window.fbq?.('consent','revoke')}catch(e){}}
      if(gaLoaded){try{window.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})}catch(e){}}
      clearTrackingCookies();
      // Remove active libraries after withdrawal; no tags load on the next page.
      if(wasActive)location.reload();
    }
  }
  function buildBanner(){
    if(document.getElementById('the303-meta-consent'))return;
    const dialog=document.createElement('section');
    dialog.id='the303-meta-consent'; dialog.className='the303-meta-consent';
    dialog.setAttribute('role','region'); dialog.setAttribute('aria-label','방문 분석 및 광고 측정 쿠키 선택');
    const content=document.createElement('div');content.className='the303-meta-consent-copy';
    const title=document.createElement('strong');title.textContent='분석·광고 쿠키 사용 안내';
    const body=document.createElement('p');
    const fullCopy=document.createElement('span');fullCopy.className='the303-meta-copy-full';fullCopy.textContent='동의 시 Google 애널리틱스로 방문·이용 현황을, Meta 픽셀로 광고 성과를 측정합니다. 거부해도 홈페이지를 이용할 수 있습니다.';
    const mobileCopy=document.createElement('span');mobileCopy.className='the303-meta-copy-mobile';mobileCopy.hidden=true;mobileCopy.textContent='동의 시 Google·Meta로 방문 및 광고 성과를 측정합니다. 거부해도 이용할 수 있습니다.';
    body.append(fullCopy,mobileCopy);
    const link=document.createElement('a');link.href='./privacy.html';link.textContent='자세히 보기';
    content.append(title,body,link);
    const actions=document.createElement('div');actions.className='the303-meta-consent-actions';
    const decline=document.createElement('button');decline.type='button';decline.className='the303-meta-reject';decline.textContent='거부';decline.addEventListener('click',()=>setChoice('denied'));
    const accept=document.createElement('button');accept.type='button';accept.className='the303-meta-accept';accept.textContent='동의';accept.addEventListener('click',()=>setChoice('granted'));
    actions.append(decline,accept);dialog.append(content,actions);document.body.appendChild(dialog);
    // Layout only: reserve the actual notice height, including font/viewport changes.
    const syncBannerSize=()=>document.body.style.setProperty('--the303-consent-height',Math.ceil(dialog.getBoundingClientRect().height)+'px');
    syncBannerSize();
    if(typeof ResizeObserver==='function'){
      bannerSizeObserver=new ResizeObserver(syncBannerSize);bannerSizeObserver.observe(dialog);
    }
  }
  function addFooterControls(){
    const bottom=document.querySelector('.site-footer .footer-bottom');
    if(!bottom||bottom.querySelector('.the303-meta-footer'))return;
    const links=document.createElement('span');links.className='the303-meta-footer';
    const info=document.createElement('a');info.href='./privacy.html';info.textContent='분석·광고 쿠키 안내';
    const settings=document.createElement('button');settings.type='button';settings.textContent='쿠키 설정';
    settings.addEventListener('click',buildBanner);
    links.append(info,settings);bottom.appendChild(links);
  }
  function onClick(event){
    if(choice!=='granted')return;
    const a=event.target.closest?.('a[href]');if(!a)return;
    try{
      const url=new URL(a.href);
      const kakao=url.hostname==='pf.kakao.com'||url.hostname==='kakao.com'||url.hostname.endsWith('.kakao.com');
      if(kakao&&loaded&&typeof window.fbq==='function')window.fbq('trackCustom','KakaoConsultClick',{channel:'kakao'});
      if(!gaLoaded||typeof window.gtag!=='function')return;
      const naverPlace=url.hostname==='map.naver.com'&&url.pathname.startsWith('/p/entry/place/');
      const naverBooking=url.hostname==='booking.naver.com'&&url.pathname.startsWith('/booking/12/bizes/1791562');
      const eventName=kakao?'kakao_consult_click':url.protocol==='tel:'?'phone_consult_click':naverPlace?'click_naver_place':naverBooking?'click_naver_booking':null;
      // Only fixed event names/channel; no phone number, link URL, form values or personal data.
      if(eventName)window.gtag('event',eventName,{send_to:GA_ID,channel:naverPlace?'naver_place':naverBooking?'naver_booking':kakao?'kakao':'phone'});
    }catch(e){}
  }
  // Keep opt-out consistent across open tabs sharing this origin.
  window.addEventListener('storage',event=>{
    if(event.key!==STORE_KEY||event.newValue===choice)return;
    if(event.newValue==='denied'||event.newValue===null){
      const wasActive=loaded||gaLoaded;
      choice=event.newValue;window[GA_DISABLE]=true;
      if(loaded){try{window.fbq?.('consent','revoke')}catch(e){}}
      if(gaLoaded){try{window.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})}catch(e){}}
      clearTrackingCookies();if(wasActive)location.reload();else if(choice===null)buildBanner();else closeBanner();
    }else if(event.newValue==='granted'){choice='granted';closeBanner();loadTracking();}
  });
  function init(){
    addFooterControls();
    document.addEventListener('click',onClick,true);
    if(choice===null){clearTrackingCookies();buildBanner();}
    else if(choice==='granted')loadTracking();
    else clearTrackingCookies();
  }
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init,{once:true}):init();
  window.THE303Meta={openSettings:buildBanner,getChoice:()=>choice,isLiveDomain:()=>isLive};
})();
