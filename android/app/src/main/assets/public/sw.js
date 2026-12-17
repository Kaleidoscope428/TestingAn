/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "1bc4928504c1b3baa19fef892122ac9e"
  }, {
    "url": "pwa-512x512.png",
    "revision": "32dc4f5edc927310daa25139de8c2df0"
  }, {
    "url": "pwa-192x192.png",
    "revision": "3fdceabd164b5a5c45540f34a069069f"
  }, {
    "url": "index.html",
    "revision": "647b069fc658157f36a2ca4c04b2a3e4"
  }, {
    "url": "icon.svg",
    "revision": "123a17cb90692174cbcd27928161653f"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "15c650fea6353aa78198a132a689fe89"
  }, {
    "url": "src/assets/images/homach_world_map_1797347709912.jpg",
    "revision": "419a8b42c11d09164fee19320e3f413c"
  }, {
    "url": "src/assets/images/homach_shop_keeper_1797347710627.jpg",
    "revision": "df848406cbf3c870eae2b58b732f6880"
  }, {
    "url": "src/assets/images/homach_menu_backdrop_1797347708111.jpg",
    "revision": "8dc3379c20cc24f763968a8c9e6a0360"
  }, {
    "url": "src/assets/images/homach_boss_card_1797347710881.jpg",
    "revision": "68ae3c78bd05bbd242ad9f8a11564b52"
  }, {
    "url": "src/assets/images/homach_battle_bg_1797347710567.jpg",
    "revision": "d025befcd43ea440f28bd4f615d8599b"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-YC-4W6Tr.css",
    "revision": null
  }, {
    "url": "assets/index-DXGH_kq6.js",
    "revision": null
  }, {
    "url": "assets/homach_world_map_1797347709912-DA22xtuz.jpg",
    "revision": null
  }, {
    "url": "assets/homach_shop_keeper_1797347710627-7nrgYCED.jpg",
    "revision": null
  }, {
    "url": "assets/homach_menu_backdrop_1797347708111-Cm5lPH55.jpg",
    "revision": null
  }, {
    "url": "assets/homach_boss_card_1797347710881-DcVDPGIO.jpg",
    "revision": null
  }, {
    "url": "assets/homach_battle_bg_1797347710567-lER6KniG.jpg",
    "revision": null
  }, {
    "url": "assets/final/map-bg.png",
    "revision": null
  }, {
    "url": "assets/final/logo.png",
    "revision": null
  }, {
    "url": "assets/final/hm-tran-yeu-linh.svg",
    "revision": null
  }, {
    "url": "assets/final/hm-linh-dong.svg",
    "revision": null
  }, {
    "url": "assets/final/hm-hoi-mach-ngoc.svg",
    "revision": null
  }, {
    "url": "assets/final/hm-ho-menh-phu.svg",
    "revision": null
  }, {
    "url": "assets/final/hm-diet-yeu-an.svg",
    "revision": null
  }, {
    "url": "assets/final/fog-up.png",
    "revision": null
  }, {
    "url": "assets/final/fog-down.png",
    "revision": null
  }, {
    "url": "assets/final/combat-bg.png",
    "revision": null
  }, {
    "url": "assets/final/ui/next.png",
    "revision": null
  }, {
    "url": "assets/final/ui/name.png",
    "revision": null
  }, {
    "url": "assets/final/ui/lac-ong.png",
    "revision": null
  }, {
    "url": "assets/final/ui/dialogue.png",
    "revision": null
  }, {
    "url": "assets/final/symbols/12_hard_alpha.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/11_hard_heart.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/10_hard_Z.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/09_hard_W.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/08_medium_V.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/07_medium_caret.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/06_medium_lt.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/05_medium_gt.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/04_easy_O.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/03_easy_dash.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/02_easy_I.svg",
    "revision": null
  }, {
    "url": "assets/final/symbols/01_easy_L.svg",
    "revision": null
  }, {
    "url": "assets/final/lam/recover.png",
    "revision": null
  }, {
    "url": "assets/final/lam/raise.png",
    "revision": null
  }, {
    "url": "assets/final/lam/idle.png",
    "revision": null
  }, {
    "url": "assets/final/lam/enter.png",
    "revision": null
  }, {
    "url": "assets/final/lam/defeat_charge.png",
    "revision": null
  }, {
    "url": "assets/final/lam/defeat.png",
    "revision": null
  }, {
    "url": "assets/final/lam/charge.png",
    "revision": null
  }, {
    "url": "assets/final/lam/cast.png",
    "revision": null
  }, {
    "url": "assets/final/lam/avatar-male.png",
    "revision": null
  }, {
    "url": "assets/final/lam/avatar-female.png",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-nhan-vat.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-nhan-vat-solid.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-nhan-vat-line.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-kho-do.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-kho-do-solid.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-kho-do-line.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-hanh-trinh.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-hanh-trinh-solid.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-hanh-trinh-line.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-cua-hang.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-cua-hang-solid.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/hm-home-cua-hang-line.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-yeu-quai-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-xac-nhan-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-vat-pham-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-trong-dong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-trang-phuc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-tiep-tuc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-tiep-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-thuy-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-thong-tin-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-thoat-man-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-tho-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-them-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-thanh-tich-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-tat-tieng-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-tam-dung-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-sinh-luc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-sao-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-rung-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-quay-lai-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-phan-thuong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-o-trang-bi-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-nu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-nhom-phat-trien-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-nhan-vat-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-nhac-nen-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-ngon-ngu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-nam-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-moc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-mo-khoa-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-mat-trong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-long-mach-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-loi-ich-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-linh-luc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-linh-dong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-ky-tu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-kim-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-khu-vuc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-khoi-phuc-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-khoa-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-kho-do-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-huong-dan-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hoi-sinh-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hoi-chieu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hoa-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-ho-menh-phu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hieu-ung-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hieu-ung-am-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hien-thi-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-hanh-trinh-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-goi-y-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-giai-doan-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-dot-quai-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-dong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-dieu-khien-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-dia-diem-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-dat-lai-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-cua-hang-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-combo-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-chuoi-ky-tu-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-choi-lai-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-chien-dau-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-chat-luong-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-cai-dat-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-boss-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-bo-qua-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-bat-dau-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/icons/duo/hm-am-thanh-duo.svg",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/png/right.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/png/left.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/png/center.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/caret.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/Z.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/W.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/V.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/S.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/O.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/L.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/glyphs/C.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_8.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_7.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_6.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_5.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_4.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_3.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_2.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/vanish_1.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_caret.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_Z.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_W.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_V.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_S.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_O.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_L.png",
    "revision": null
  }, {
    "url": "assets/final/fx/textbox/fx/burn_C.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/moc_tinh/move.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/moc_tinh/death.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/ma_troi/move.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/ma_troi/death.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/ma_da/move.png",
    "revision": null
  }, {
    "url": "assets/final/enemies/ma_da/death.png",
    "revision": null
  }, {
    "url": "assets/final/boss/animations.json",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/sun_impact-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/summon_open-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/summon_hold-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/summon_close-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/roots-2.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/roots-1.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/roots-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/root_warn-1.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/root_warn-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/root_recover-1.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/root_recover-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/portal_open-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/portal_hold-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/portal_close-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/lam_idle-1.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/lam_idle-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/lam_great_cast-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/lac_bird-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/interrupt-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/idle-1.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/idle-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/hurt-0.png",
    "revision": null
  }, {
    "url": "assets/final/boss/atlas/death-0.png",
    "revision": null
  }, {
    "url": "assets/aistudio/recover_ac6fdc57.png",
    "revision": null
  }, {
    "url": "assets/aistudio/raise_c86b7667.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_e42a3bd0.png",
    "revision": null
  }, {
    "url": "assets/aistudio/idle_a3366017.png",
    "revision": null
  }, {
    "url": "assets/aistudio/charge_5e6e2071.png",
    "revision": null
  }, {
    "url": "assets/aistudio/cast_2dd793a3.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Lang_Dong_Ho_1-1_f5022ebc.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Fog_tren_14f1e930.png",
    "revision": null
  }, {
    "url": "assets/aistudio/Fog_duoi_61ddfc5d.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "15c650fea6353aa78198a132a689fe89"
  }, {
    "url": "icon.svg",
    "revision": "123a17cb90692174cbcd27928161653f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "3fdceabd164b5a5c45540f34a069069f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "32dc4f5edc927310daa25139de8c2df0"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "1bc4928504c1b3baa19fef892122ac9e"
  }, {
    "url": "manifest.webmanifest",
    "revision": "1ae61043044235c7aaecf22f44263443"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
