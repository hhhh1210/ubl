/*
 * Huya iOS Ad Clean helper for Surge
 * Standalone companion for huya-core-scripted.sgmodule.
 * Scope: return request-stage no-fill responses for Huya iOS startup ad traffic.
 */

(function () {
  const url = ($request && $request.url) || "";
  const arg = typeof $argument === "string" ? $argument : "";

  function finishDirectJson(obj, marker) {
    return $done({
      response: {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-uBO-Huya": marker
        },
        body: JSON.stringify(obj)
      }
    });
  }

  // Settings contain ASCII only. Encode directly without a temporary byte array.
  function encodeSetting(value) {
    const str = JSON.stringify(value);
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let out = "";
    for (let i = 0; i < str.length; i += 3) {
      const n = str.charCodeAt(i) << 16 | str.charCodeAt(i + 1) << 8 | str.charCodeAt(i + 2);
      out += chars[n >>> 18] + chars[(n >>> 12) & 63] +
        (i + 1 < str.length ? chars[(n >>> 6) & 63] : "=") +
        (i + 2 < str.length ? chars[n & 63] : "=");
    }
    return out;
  }

  function noAdGdtSetting() {
    const cleanSdkSetting = {
      perfRate: 0,
      reportRate: 0,
      spsbt: 0,
      stop: 1,
      tpl: "",
      drdwl: "",
      spl_maxrn: 0,
      splashReqAdCount: 0,
      openSplashDynamic: 0,
      openSplashPreload: 0,
      tangram_splash_material_check: 0,
      enableDSDKBackgroundSaveTemplateDict: 0,
      newDeviceIntoFetch: 0,
      cookieForLastAds: 0,
      enableIdfaCache: 0,
      maxCount: 0,
      native_loadad_count_limit: 0,
      inter_loadad_count_limit: 0,
      sscaad: 0,
      pingLocalDnsList: "",
      srcap: 0,
      spl_exptime: 0,
      spl_ltime: 0,
      lgtSplash_isDestroyInUIThread: 1,
      rewardH5EffectiveTime: 0,
      miniCardList: "",
      real_time_report_event_id_list: "",
      performance_js_url: "",
      rewardVideoUseJsCallbackJudgeWebSuccess: "",
      appstore_preload_sampling_rate: "0",
      transitionsstoreswitch: 0,
      maxImageStorageSize: 0,
      antiSpamTestRate: 0,
      buglyRate: 0,
      reqInterval: 86400,
      videoTopPortrait: 0
    };
    return {
      ret: 0,
      seq: 0,
      suid: "",
      sig: {},
      ebid: "",
      setting: {
        sdk: encodeSetting(cleanSdkSetting),
        app: encodeSetting({
          "5035917038257268": { dynamic_use_lgt: 0 }
        })
      }
    };
  }

  function getRequestData() {
    const body = ($request && $request.body) || "";
    const queryIndex = url.indexOf("?");
    const query = queryIndex === -1 ? "" : url.slice(queryIndex + 1);
    return String(body && query ? body + "&" + query : body || query);
  }

  function isHuyaGdtSettingRequest() {
    const requestData = getRequestData();
    return /1112179873/.test(requestData) && /com(?:%2E|\.)yy(?:%2E|\.)kiwi/i.test(requestData);
  }

  function isHuyaGdtExappRequest() {
    const requestData = getRequestData();
    const hasSlot = /(?:^|&)posid=(?:3026774105282411|3096015588382074|4076515691155523|6076318568786637)(?:&|$)/.test(requestData);
    const hasApp = /hostappid%22%3A%221112179873|hostappid"?\s*[:=]\s*"?1112179873|com\.yy\.kiwi/i.test(requestData);
    return hasSlot && hasApp;
  }

  function cleanGdtExappRequest() {
    if (!isHuyaGdtExappRequest()) return $done({});
    return finishDirectJson(
      { ret: 0, rpt: 0, msg: "", reqinterval: 3600, last_ads: {}, data: {} },
      "gdt-exapp-request-nofill-1"
    );
  }

  try {
    if (/phase=gdt-setting-request/.test(arg)) {
      if (!isHuyaGdtSettingRequest()) return $done({});
      return finishDirectJson(noAdGdtSetting(), "gdt-setting-request-clean-3");
    }
    if (/phase=gdt-exapp-request/.test(arg)) return cleanGdtExappRequest();
    return $done({});
  } catch (_) {
    return $done({});
  }
})();
