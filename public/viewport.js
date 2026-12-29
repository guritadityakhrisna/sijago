// File: 02-versi-react-src/public/viewport.js
// Skrip KLASIK (bukan modul) yang dimuat di <head>: mengatur viewport/orientasi di HP sebelum halaman digambar.
  // Selalu tampilkan layout desktop (width=1400) dan, di HP, paksa mode LANDSCAPE.
  // 1) Android/Chrome: ketuk layar sekali -> fullscreen + screen.orientation.lock('landscape')
  //    (kunci orientasi asli, jadi HP langsung landscape walau auto-rotate mati).
  // 2) Jika kunci tidak didukung (mis. iPhone) atau gagal: halaman diputar 90° lewat
  //    CSS html.force-landscape selama HP masih portrait.
  (function(){
    var de = document.documentElement;
    var vp = document.getElementById('viewportMeta');
    var DESK_W = 1500;   // lebar layout desktop (px)
    var sMin = Math.min(screen.width, screen.height);
    var sMax = Math.max(screen.width, screen.height);
    var isPhone = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) && sMin <= 600;
    if(!isPhone) return;

    var locked = false;

    function isPortrait(){
      return window.matchMedia('(orientation: portrait)').matches;
    }
    // CSS untuk mode putar: layout desktop 1400px penuh, hanya diputar 90° (tanpa aturan mobile).
    var st = document.createElement('style');
    st.textContent =
      'html.rot-landscape{position:absolute;left:0;transform-origin:0 0;overflow-x:hidden;overflow-y:auto;}' +
      'html.scale-fit{position:absolute;left:0;top:0;transform-origin:0 0;overflow-x:hidden;overflow-y:auto;}' +
      'html.scale-fit body,html.rot-landscape body{min-height:100%;}' +
      'html.scale-fit .app{min-height:100%;}' +
      'html.rot-landscape .app{min-height:100%;}';
    document.head.appendChild(st);

    function sizeRot(){
      // Viewport selalu width=1400, jadi media query mobile TIDAK aktif -> tampilan = desktop.
      // Skala k membuat 1400px layout memenuhi tinggi layar (sisi panjang HP).
      var vw = window.innerWidth, vh = window.innerHeight;
      var k = vh / DESK_W;
      de.style.width  = DESK_W + 'px';
      de.style.height = (vw / k) + 'px';
      de.style.top    = vh + 'px';
      de.style.transform = 'rotate(-90deg) scale(' + k + ')';
    }
    var scaleNow = 0, lastKey = '';
    function setVp(S){
      scaleNow = S;
      var t = S.toFixed(4);
      if(vp) vp.setAttribute('content',
        'width=' + DESK_W + ',initial-scale=' + t + ',minimum-scale=' + t + ',maximum-scale=5,user-scalable=yes');
    }
    function clearInline(){
      de.style.width = de.style.height = de.style.top = de.style.transform = '';
    }
    function sizeFit(){
      // Cadangan bila browser mengabaikan meta viewport: layout dipaksa 1280px lalu diskalakan muat layar.
      var k = window.innerWidth / DESK_W;
      de.style.width  = DESK_W + 'px';
      de.style.height = (window.innerHeight / k) + 'px';
      de.style.top    = '0px';
      de.style.transform = 'scale(' + k + ')';
    }
    function fit(n, rot){
      var vv = window.visualViewport;
      if(!scaleNow || (vv && vv.scale > 1.05)) return;      // abaikan saat user sedang zoom
      var w = window.innerWidth;
      if(Math.abs(w - DESK_W) <= DESK_W * 0.01) return;      // sudah pas
      if(n < 2){
        setVp(scaleNow * w / DESK_W);
        setTimeout(function(){ fit(n + 1, rot); if(rot) sizeRot(); }, 250);
      } else if(!rot){
        de.classList.add('scale-fit');                       // browser tidak menurut -> skala manual
        sizeFit();
      }
    }
    function apply(){
      var rot = isPortrait() && !locked;
      var key = rot ? 'rot' : (isPortrait() ? 'port' : 'land');
      if(key === lastKey) return;
      lastKey = key;
      de.classList.remove('rot-landscape');
      de.classList.remove('scale-fit');
      clearInline();
      if(rot) de.classList.add('rot-landscape');
      setVp((isPortrait() ? sMin : sMax) / DESK_W);
      setTimeout(function(){
        fit(0, rot);
        if(rot) sizeRot();
      }, 250);
    }
    function disableForce(){
      lastKey = '';
      de.classList.remove('rot-landscape');
      de.classList.remove('scale-fit');
      clearInline();
    }

    function canLock(){
      return !!((de.requestFullscreen || de.webkitRequestFullscreen) &&
                screen.orientation && screen.orientation.lock);
    }
    function tryLock(){
      if(!canLock()) return;
      // Lepas rotasi CSS sementara agar fullscreen & kunci orientasi bekerja normal.
      disableForce();
      var req = de.requestFullscreen || de.webkitRequestFullscreen;
      var p;
      try{ p = req.call(de); }catch(e){ p = Promise.reject(e); }
      Promise.resolve(p)
        .then(function(){ return screen.orientation.lock('landscape'); })
        .then(function(){ locked = true; apply(); })
        .catch(function(){ locked = false; apply(); });
    }
    function arm(){
      if(!canLock()) return;
      document.addEventListener('click', tryLock, { once:true, passive:true });
      document.addEventListener('touchend', tryLock, { once:true, passive:true });
    }
    function onFsChange(){
      if(!document.fullscreenElement && !document.webkitFullscreenElement){
        locked = false;      // keluar fullscreen = kunci orientasi lepas
        apply();
        arm();               // siap mengunci lagi di ketukan berikutnya
      }
    }

    // Hapus aturan @media (max-width) agar tata letak HP tidak pernah aktif -> selalu layout desktop.
    function stripMobileMedia(){
      for(var i = 0; i < document.styleSheets.length; i++){
        var sh = document.styleSheets[i], rules;
        try{ rules = sh.cssRules; }catch(e){ continue; }
        for(var j = rules.length - 1; j >= 0; j--){
          var r = rules[j];
          if(r.type === 4 && /max-width\s*:\s*\d+px/.test(r.conditionText || r.media.mediaText) &&
             !/print|min-width/.test(r.conditionText || r.media.mediaText)){
            try{ sh.deleteRule(j); }catch(e){}
          }
        }
      }
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stripMobileMedia);
    else stripMobileMedia();

    window.addEventListener('resize', function(){ apply(); if(de.classList.contains('rot-landscape')) sizeRot(); else if(de.classList.contains('scale-fit')) sizeFit(); });
    window.addEventListener('orientationchange', function(){ setTimeout(apply, 150); });
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    apply();
    arm();
  })();
