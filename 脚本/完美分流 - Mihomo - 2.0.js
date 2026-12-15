// ================================================================
// FlClash / Mihomo Ultimate Overwrite Script (v8.3.1)
// 适用平台：Windows / Android / macOS / Linux (FlClash / Mihomo 内核)
// 16 个业务组独立选区，「一键代理」只处理 MATCH。单一 AI 组使用内置清单和每日更新的专项规则。
// 美国自动选择优先采用节点名称中的纯净、住宅标签，不做在线 IP 信誉检测。
// ================================================================

// ---------------- 可调参数（集中放在顶部） ----------------
// 首次导入的首选地区。客户端已缓存的手动选择可能优先于这些默认值。
const BUSINESS_DEFAULTS = {
  "AI": "美国",       "YouTube": "香港",  "Google": "新加坡", "GitHub": "香港",
  "Netflix": "美国",  "Spotify": "香港",  "Steam": "香港",    "Telegram": "香港",
  "X": "香港",        "Meta": "香港",     "Discord": "香港",  "Reddit": "香港",
  "TikTok": "日本",   "Apple": "国内直连", "Microsoft": "国内直连", "网络检测": "香港"
};
const US_CLEAN_FIRST = true;     // 纯净标签 > 住宅/家宽标签 > 常规美国节点。同类内沿用倍率偏好。
const AI_AUTO_UPDATE = true;     // 由 Mihomo 更新 AI 专项规则。关闭后只用内置 AI 域名清单。
const AI_UPDATE_INTERVAL = 86400; // 秒。更新域名规则，不会下载或执行远程脚本。
const AI_SOURCES = [
  "meta-ai", "manus", "openai", "anthropic", "google-gemini", "xai", "github-copilot",
  "cursor", "windsurf", "jetbrains-ai", "huggingface", "perplexity", "poe"
];
// 上游综合 AI 库混有中国厂商的海外域名。仅引用上面的专项库，单独维护缺少专项库的服务。
const AI_EXTRA_SUFFIXES = [
  // Qoder 国际版官网、IDE、CLI 和登录 API。国内版 qoder.cn、qoder.com.cn 沿用普通分流。
  "qoder.com", "qoder.ai", "qoder.sh",
  "muse.ai", "genspark.ai", "manus.im", "manuscdn.com",
  "klingai.com"                  // 仅可灵国际版。国内版 klingai.kuaishou.com 沿用普通分流。
];
const CDN_HOST = "gcore.jsdelivr.net";                         // 统一 CDN 镜像域名；若拉取超时可换 fastly.jsdelivr.net / testingcf.jsdelivr.net / cdn.jsdelivr.net
const CUSTOM_ICON_REPO = "Allison-520/Mihomo-Traffic-routing"; // 自建图标库填 "用户名/仓库名"（留空用默认公共图标）
const CUSTOM_ICON_REF = "main";                                // 自建图标库分支名或 40 位 Commit Hash
const CUSTOM_ICON_DIR = "icons";                               // 图标在仓库内的子目录名（放在 icons 文件夹填 "icons"；放在根目录填 ""）
const ENABLE_CN_AD_RULE = true;                                // true：在原有海外广告库基础上叠加 AWAvenue 秋风中文广告规则（.mrs 二进制，低内存）
const AD_WHITELIST = [                                         // 广告误杀直连放行白名单（仅走 DIRECT；需放行到代理请用 CUSTOM_RULES；排在 AdsCN/Ads 之前；填域名后缀即可，如 "example.com"）
  // "example.com"
];
const CUSTOM_RULES = [                                         // 自定义规则（排在广告过滤之前，可用于“广告误杀放行到代理”，AD_WHITELIST 只能放行到 DIRECT）；格式同 Clash 规则，规则类型大小写均可（会统一转为大写），目标须为已存在的策略组/节点/DIRECT/REJECT；类型/目标/规则集无效的条目会被跳过并告警，IP-CIDR 与端口类规则会做基本载荷格式校验，其余类型的载荷写法不校验，写错仍可能导致加载失败
  // "DOMAIN-SUFFIX,example.com,Google",
  // "DOMAIN-SUFFIX,example.org,DIRECT"
];
const ENABLE_BT_DIRECT = true;                                 // true：BT/PT 下载客户端进程强制直连（避免耗尽机场流量/违反机场条款；代价是对等端可见真实 IP）；仅匹配这些进程，不使用 BT/PT 时对其他流量无影响
const MIXED_PORT = null;                                       // null：保留原配置/客户端端口（缺失时默认 7890）；填数字则强制覆写
const ALLOW_LAN = null;                                        // null：保留原配置/客户端设置（缺失时默认 false）；填 true/false 强制覆写
const IPV6 = false;                                            // 全局与 DNS IPv6 开关；若本地网络与机场均需 IPv6 可改为 true
const DNS_LISTEN = "127.0.0.1:10535";                           // DNS 监听地址；如需局域网共享 DNS 可改为 "0.0.0.0:10535"
const LOG_LEVEL = "error";                                     // 排错时可临时改为 "warning" 或 "info"
const MANAGE_TUN = false;                                      // false：TUN 完全交给 FlClash 界面管理（推荐）；true：由脚本写入 tun 参数
const STRICT_ROUTE = false;                                    // 仅 MANAGE_TUN = true 时生效；Windows 若严格防 DNS 泄露可改为 true
const BLOCK_QUIC = false;                                      // 默认关闭；若机场不支持 UDP 导致视频卡顿，改为 true（仅拦截海外流媒体/AI QUIC，不伤国内）
const FIND_PROCESS_MODE = "off";                            // 进程直连依赖此项；安卓若改用 FlClash“访问控制”分应用代理，可改为 "off" 更省电
const FILTER_INFO_NODES = true;                                // true：清理机场官网/续费/流量/假地址占位节点；若怀疑误删奇葩命名节点，改为 false 一键放行
const EXCLUDE_HIGH_MULT_IN_PROVIDER_AUTO = true;               // 代理集合模式下，优先测速 <=1x 节点，若该地区全为高倍率则自动降级兜底到全量测速
const PREWARM_PROVIDER_FALLBACK = false;                       // true：启动后主动探测动态地区组
const AUTO_REGION_FALLBACK = true;                             // 动态订阅自动跳过不可用地区；关闭后直接选首选地区
const CAP_AUTO_AT_2X = false;                                 // true：超过 2 倍的节点只允许手选，无合规节点时自动组拒绝连接
const TEST_URL = "https://www.gstatic.com/generate_204";
const LOCAL_DNS = [];                                         // 如需解析内网私有域名，填路由器 DNS 地址数组；默认保留原设置
const CN_IP_RESOLVE = false;                                  // true：最后的 CNIP 规则允许主动解析未命中域名，增加 DNS 查询
const BLOCK_EMPTY_REGION = true;                               // 代理集合模式下，空地区组使用原生 empty-fallback: REJECT 阻断，防止静默回落直连泄露真实 IP
const ICON_REPO_REF = "main";                                  // 默认公共图标仓库分支或 Commit Hash

function main(config) {
  if (!config || typeof config !== "object") {
    return config;
  }

  // 前置空订阅检查：在修改任何配置前直接原样返回，避免留下半残配置
  const rawProxies = Array.isArray(config["proxies"]) ? config["proxies"] : [];
  const providerNames =
    config["proxy-providers"] && typeof config["proxy-providers"] === "object"
      ? Object.keys(config["proxy-providers"])
      : [];
  const hasProviders = providerNames.length > 0;

  if (rawProxies.length === 0 && !hasProviders) {
    return config;
  }

  const rollbackConfig = config;
  try {
    config = JSON.parse(JSON.stringify(config));
  } catch (_) {
    return rollbackConfig;
  }
  const nodes = Array.isArray(config.proxies) ? config.proxies : [];

  try {
    const uniq = arr => [...new Set(arr)];

    // ================================================================
    // 1. 基础参数与内核优化（尊重原有端口与局域网设置，移除冗余 geox-url）
    // ================================================================

    if (typeof MIXED_PORT === "number") {
      config["mixed-port"] = MIXED_PORT;
    } else if (config["mixed-port"] == null && config["port"] == null) {
      config["mixed-port"] = 7890;
    }

    if (typeof ALLOW_LAN === "boolean") {
      config["allow-lan"] = ALLOW_LAN;
    } else if (typeof config["allow-lan"] !== "boolean") {
      config["allow-lan"] = false;
    }

    if (config["allow-lan"] === false) {
      delete config["bind-address"];
    }

    config["mode"] = "rule";
    config["unified-delay"] = true;
    config["tcp-concurrent"] = true;
    config["log-level"] = LOG_LEVEL;
    config["ipv6"] = IPV6;
    config["find-process-mode"] = FIND_PROCESS_MODE;
    config["keep-alive-interval"] = 30;
    config["keep-alive-idle"] = 30;
    config["disable-keep-alive"] = false;

    config["profile"] = {
      "store-selected": true,
      "store-fake-ip": true
    };

    // 已全面迁移至 .mrs 二进制规则，关闭 GEO 自动更新并采用低内存加载模式
    config["geodata-loader"] = "memconservative";
    config["geo-auto-update"] = false;

    // ================================================================
    // 2. DNS（规则集分流、独立节点解析及可选内网解析）
    // ================================================================

    const domesticDoH = [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ];
    const domesticDoHDirect = domesticDoH.map(url => `${url}#DIRECT`);

    const fakeIpFilter = uniq([
      "*.lan", "*.local", "*.localhost", "*.home.arpa",
      "*.in-addr.arpa", "*.ip6.arpa",
      "time.*.com", "time.*.gov", "pool.ntp.org",

      "+.push.apple.com", "mesu.apple.com",
      "swscan.apple.com", "captive.apple.com",

      "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com",
      "+.msftconnecttest.com", "+.msftncsi.com",

      "localhost.ptlogin2.qq.com",
      "localhost.sec.qq.com",
      "localhost.work.weixin.qq.com",

      "+.oray.com", "+.oray.net", "+.sunlogin.net",
      "+.todesk.com", "+.todesk.net",
      "+.anydesk.com", "+.teamviewer.com",
      "+.rustdesk.com",

      "+.qq.com", "+.tencent.com", "+.wechat.com",

      "+.bilibili.com", "+.bilivideo.com", "+.hdslb.com",
      "+.taobao.com", "+.tmall.com",
      "+.aliyun.com", "+.alipay.com",
      "+.jd.com", "+.baidu.com",
      "+.163.com", "+.126.net",

      // 坚果云 WebDAV
      "+.jianguoyun.com",
      "+.nutstore.net"
    ]);

    const nameserverPolicy = {
      "rule-set:CN": domesticDoHDirect,
      "rule-set:Private": LOCAL_DNS.length ? LOCAL_DNS : domesticDoHDirect,
      "+.jsdelivr.net": domesticDoHDirect,
      "+.jianguoyun.com": domesticDoHDirect,
      "+.nutstore.net": domesticDoHDirect,
      "+.oray.com": domesticDoHDirect,
      "+.oray.net": domesticDoHDirect,
      "+.sunlogin.net": domesticDoHDirect,
      "+.todesk.com": domesticDoHDirect,
      "+.todesk.net": domesticDoHDirect
    };

    if (CDN_HOST && !CDN_HOST.endsWith(".jsdelivr.net") && CDN_HOST !== "jsdelivr.net") {
      nameserverPolicy[CDN_HOST] = domesticDoHDirect;
    }

    config["dns"] = {
      "enable": true,
      "listen": DNS_LISTEN,
      "prefer-h3": false,
      "ipv6": IPV6,
      "respect-rules": true,
      "enhanced-mode": "fake-ip",
      "fake-ip-range": "198.18.0.1/16",
      "fake-ip-filter-mode": "blacklist",
      "fake-ip-filter": fakeIpFilter,

      "default-nameserver": [
        "223.5.5.5",
        "119.29.29.29"
      ],

      "proxy-server-nameserver": domesticDoHDirect,
      "direct-nameserver": domesticDoHDirect,
      "direct-nameserver-follow-policy": LOCAL_DNS.length > 0,

      "nameserver": [
        "https://1.1.1.1/dns-query",
        "https://8.8.8.8/dns-query"
      ],

      "nameserver-policy": nameserverPolicy
    };

    // IPv6 开启时补充 fake-ip 的 IPv6 地址池，否则 fake-ip 模式下 AAAA 查询无法解析（IPV6=false 时不写入，行为不变）
    if (IPV6) {
      config["dns"]["fake-ip-range6"] = "fdfe:dcba:9876::/64";
    }

    // ================================================================
    // 3. TUN / Sniffer / NTP
    // ================================================================

    if (MANAGE_TUN) {
      const existingTun =
        config["tun"] && typeof config["tun"] === "object" ? config["tun"] : {};
      config["tun"] = Object.assign({}, existingTun, {
        "enable": existingTun.enable !== false,
        "stack": "mixed",
        "dns-hijack": ["any:53", "tcp://any:53"],
        "auto-route": true,
        "auto-detect-interface": true,
        "strict-route": STRICT_ROUTE,
        "mtu": 1500,
        "disable-icmp-forwarding": true
      });
    }

    config["sniffer"] = {
      "enable": true,
      "parse-pure-ip": true,
      "force-dns-mapping": true,
      "override-destination": false,

      "sniff": {
        "HTTP": { "ports": [80, "8080-8880"] },
        "TLS": { "ports": [443, 8443] },
        "QUIC": { "ports": [443, 8443] }
      },

      "skip-domain": uniq([
        "+.push.apple.com",
        "+.mijia.cloud",
        "+.qq.com",
        "+.oray.com",
        "+.oray.net",
        "+.sunlogin.net",
        "+.todesk.com",
        "+.todesk.net",
        "+.anydesk.com",
        "+.jianguoyun.com",
        "+.nutstore.net"
      ])
    };

    // Mihomo NTP interval 单位固定为整数分钟（30 = 每 30 分钟校时一次）
    config["ntp"] = {
      "enable": true,
      "write-to-system": false,
      "server": "time.apple.com",
      "port": 123,
      "interval": 30
    };

    // ================================================================
    // 4. 地区单一数据源定义（统一派生静态识别、动态过滤与中转改名正则）
    //    注意：美国排在加拿大前，确保 US-CA 优先匹配为美国
    // ================================================================

    const ZWS = "\u200B";
    const REGION_DEFS = [
      {
        name: "香港",
        flag: "🇭🇰",
        display: `香${ZWS}港`,
        fullTokens: ["香港", "Hong\\s*Kong", "HKG"],
        shortCodes: ["HK"]
      },
      {
        name: "台湾",
        flag: "🇹🇼",
        display: `台${ZWS}湾`,
        fullTokens: ["台湾", "台灣", "台北", "新北", "高雄", "彰化", "Taiwan", "Taipei"],
        shortCodes: ["TW", "TPE", "KHH", "TSA"]
      },
      {
        name: "日本",
        flag: "🇯🇵",
        display: `日${ZWS}本`,
        fullTokens: ["日本", "东京", "東京", "大阪", "埼玉", "名古屋", "Japan", "Tokyo", "Osaka"],
        shortCodes: ["JP", "NRT", "HND", "KIX"]
      },
      {
        name: "新加坡",
        flag: "🇸🇬",
        display: `新${ZWS}加坡`,
        fullTokens: ["新加坡", "狮城", "獅城", "坡县", "Singapore"],
        shortCodes: ["SG", "SIN"]
      },
      {
        name: "韩国",
        flag: "🇰🇷",
        display: `韩${ZWS}国`,
        fullTokens: ["韩国", "韓國", "首尔", "首爾", "春川", "Korea", "Seoul"],
        shortCodes: ["KR", "ICN", "SEL"]
      },
      {
        name: "美国",
        flag: "🇺🇸",
        display: `美${ZWS}国`,
        fullTokens: [
          "美国", "美國", "美西", "美东", "洛杉矶", "圣何塞", "聖何塞", "硅谷",
          "西雅图", "纽约", "芝加哥", "达拉斯", "凤凰城", "俄勒冈",
          "United\\s*States", "America", "Los\\s*Angeles", "San\\s*Jose",
          "San\\s*Francisco", "Seattle", "New\\s*York", "Dallas", "Chicago", "Silicon"
        ],
        shortCodes: ["US[-_ ]?CA", "USA", "US", "LAX", "SFO", "JFK", "SJC", "SEA", "ORD", "DFW", "IAD"]
      },
      {
        name: "加拿大",
        flag: "🇨🇦",
        display: `加${ZWS}拿大`,
        fullTokens: ["加拿大", "多伦多", "温哥华", "蒙特利尔", "Canada", "Toronto", "Vancouver", "Montreal"],
        shortCodes: ["CA", "YYZ", "YVR"]
      },
      {
        name: "英国",
        flag: "🇬🇧",
        display: `英${ZWS}国`,
        fullTokens: ["英国", "英國", "伦敦", "倫敦", "曼彻斯特", "United\\s*Kingdom", "Britain", "London"],
        shortCodes: ["UK", "LHR", "LON"]
      }
    ];

    const namedRegions = REGION_DEFS.map(d => d.name);
    const regionOrder = namedRegions.concat(["其他地区"]);

    const regionCorePatterns = {};
    REGION_DEFS.forEach(def => {
      const fullPart = [def.flag].concat(def.fullTokens).join("|");
      const shortPart = def.shortCodes.join("|");
      regionCorePatterns[def.name] =
        `${fullPart}|(?:^|[^a-zA-Z0-9])(?:${shortPart})(?:\\d|[^a-zA-Z]|$)`;
    });

    const arrowSuffixRe2 =
      "\\s*(?:中转|中轉|入口|转发|轉發|专线|專線|直连)?\\s*(?:->|-->|=>|→|➜|➔)";

    // 为 proxy-providers 注入中转入口预处理规则（override.proxy-name，100% Go RE2 兼容）：
    // 1) 箭头中转（香港→德国 / HK->JP）统一规范并插入零宽空格，视觉美观且避开入口误匹配
    // 2) “经由/通过/经 + 地区”无箭头中转（长词优先）
    // 3) “入口地区 + 中转/入口/转发 + 另外7大区”（非贪婪 .*? 防止过度吞词，不误伤 香港中转01 / US-CA）
    const providerTransitRewriteRules = [
      { pattern: "(?i)(South|Latin|Central)(\\s*)A(merica)", target: "${1}${2}A" + ZWS + "${3}" },
      { pattern: "(?i)(东南亚|South\\s*East\\s*Asia)([ _-]*)S(EA)([^a-zA-Z]|$)", target: "${1}${2}S" + ZWS + "${3}${4}" }
    ];
    const extraExits = "德国|德國|法国|法國|荷兰|荷蘭|澳大利亚|澳洲|俄罗斯|印度|土耳其|马来西亚|泰国|越南|菲律宾|巴西|阿根廷|南非|德国法兰克福|法兰克福|伦敦|巴黎|悉尼|Germany|Frankfurt|France|Paris|Netherlands|Amsterdam|Australia|Sydney|Russia|India|Turkey|Malaysia|Thailand|Vietnam|Philippines|Brazil|Argentina|South Africa|(?:DE|FRA|FR|NL|AMS|AU|SYD|RU|IN|TR|MY|TH|VN|PH|BR)(?:[^a-zA-Z]|$)";
    REGION_DEFS.forEach(def => {
      const allTokens = def.fullTokens.concat(def.shortCodes).join("|");
      const fullPart = def.fullTokens.join("|");
      const shortPart = def.shortCodes.join("|");

      providerTransitRewriteRules.push({
        "pattern": `(?i)(^|[^a-zA-Z0-9])(?:(?:${def.flag}\\s*)?(?:${allTokens})|${def.flag})${arrowSuffixRe2}`,
        "target": "${1}" + def.display + "→"
      });

      providerTransitRewriteRules.push({
        "pattern": `(?i)(经由|通过|经)(\\s*)(?:(?:${def.flag}\\s*)?(?:${fullPart})|${def.flag})`,
        "target": "${1}${2}" + def.display
      });

      providerTransitRewriteRules.push({
        "pattern": `(?i)(经由|通过|经)(\\s*)(?:${def.flag}\\s*)?(?:${shortPart})(\\d|[^a-zA-Z]|$)`,
        "target": "${1}${2}" + def.display + "${3}"
      });

      const others = REGION_DEFS.filter(d => d.name !== def.name);
      const otherFullAndFlags = others
        .flatMap(d => [d.flag].concat(d.fullTokens))
        .concat([extraExits]).join("|");
      const otherShortCodes = others
        .flatMap(d =>
          def.name === "美国" && d.name === "加拿大"
            ? d.shortCodes.filter(c => c !== "CA")
            : d.shortCodes
        )
        .join("|");
      const otherTargetRe2 =
        `(?:${otherFullAndFlags}|(?:${otherShortCodes})(?:\\d|[^a-zA-Z]|$)|.*?(?:${otherFullAndFlags}|[^a-zA-Z0-9](?:${otherShortCodes})(?:\\d|[^a-zA-Z]|$)))`;

      providerTransitRewriteRules.push({
        "pattern": `(?i)(^|[^a-zA-Z0-9])(?:(?:${def.flag}\\s*)?(?:${allTokens})|${def.flag})(\\s*(?:中转|中轉|入口|转发|轉發)[\\s\\-_:|/]*)(${otherTargetRe2})`,
        "target": "${1}" + def.display + "${2}${3}"
      });
    });

    // ================================================================
    // 5. 节点收集、去除官网推广节点、保留名清洗与 Provider 预处理注入
    // ================================================================

    const businessGroupNames = Object.keys(BUSINESS_DEFAULTS);
    const managedGroupSet = new Set(["一键代理", "国内直连", "广告过滤", ...businessGroupNames]);
    const usTierNames = ["美国-纯净", "美国-住宅"];
    usTierNames.forEach(prefix => {
      managedGroupSet.add(prefix + "低倍自动");
      managedGroupSet.add(prefix + "全量自动");
    });

    regionOrder.forEach(region => {
      managedGroupSet.add(region);
      managedGroupSet.add(`${region}-自动选择`);
      managedGroupSet.add(`${region}-低倍自动`);
      managedGroupSet.add(`${region}-全量自动`);
    });

    const reservedProxyNames = new Set([
      "DIRECT", "REJECT", "REJECT-DROP", "PASS", "GLOBAL", "COMPATIBLE"
    ]);

    const isReservedOrManagedName = name =>
      managedGroupSet.has(name) || reservedProxyNames.has(name.toUpperCase());

    if (hasProviders) {
      providerNames.forEach(name => {
        const provider = config["proxy-providers"][name];
        if (!provider || typeof provider !== "object") return;

        // 1) 自动补全健康检查，确保 url-test / fallback 对代理集合节点生效
        const hc =
          provider["health-check"] && typeof provider["health-check"] === "object"
            ? provider["health-check"]
            : {};

        if (hc.enable !== true) {
          provider["health-check"] = Object.assign({}, hc, {
            "enable": true,
            "url": hc.url || TEST_URL,
            "interval": hc.interval || 300,
            "timeout": hc.timeout || 5000,
            "lazy": hc.lazy !== undefined ? hc.lazy : true
          });
        }
        const check = provider["health-check"];
        if (check.url === TEST_URL && check["expected-status"] == null) check["expected-status"] = "204";
        // 2) 注入原生 override.proxy-name 中转前缀预处理（保留订阅原有改名规则）
        const existingOverride =
          provider["override"] && typeof provider["override"] === "object"
            ? provider["override"]
            : {};
        const existingProxyNameRules = Array.isArray(existingOverride["proxy-name"])
          ? existingOverride["proxy-name"]
          : [];

        provider["override"] = Object.assign({}, existingOverride, {
          "proxy-name": existingProxyNameRules.concat(providerTransitRewriteRules.filter(rule =>
            !existingProxyNameRules.some(r => r && r.pattern === rule.pattern && r.target === rule.target)))
        });
      });
    }

    // 清除官网/续费/推广/流量公告等非正常线路节点，保持面板整洁且不污染自动测速
    const infoRe2Core = [
      "官网", "官方网", "网址", "域名\\s*[:：]", "地址发布", "发布页", "永久地址", "防失联", "失联",
      "剩余流量", "流量剩余", "已用流量", "可用流量", "流量重置", "距离下次重置", "重置时间",
      "套餐到期", "购买套餐", "续费", "到期时间", "过期时间", "过期", "到期",
      "系统维护", "节点维护", "维护通知", "最新公告", "重要通知", "公告",
      "官方群组", "电报群", "通知频道", "联系客服", "联系方式", "客服", "邀请返利",
      "使用说明", "使用教程", "安装.*软件", "最新版(?:软件|客户端|本)",
      "更新.*订阅", "订阅.*更新", "下载.*客户端", "客户端(?:下载|升级|更新)", "升级.*客户端",
      "↑↑", "↓↓", "打开.*(?:上面|下面|上方|下方)", "尽快.*(?:访问|打开|更新)",
      "https?://", "(?:^|[^a-zA-Z0-9])www\\.",
      "Traffic\\s*[:：]", "Traffic\\s*Left", "Expire\\s*[:：]", "Expire\\s*Date",
      "Reset\\s*[:：]", "Reset\\s*Date", "Data\\s*Reset", "Official\\s*Website"
    ].join("|");

    const buildRe2 = parts => "(?i)(" + parts.map(p => `(?:${p})`).join("|") + ")";

    const infoNodePattern = new RegExp(infoRe2Core, "i");
    // 127.0.0.1 / localhost 可能为本机 SOCKS、HTTP 或链式中转入口。
    const dummyServerPattern = /^(0\.0\.0\.0|example\.com)$/i;

    function isUsableProxy(proxy) {
      if (!proxy || typeof proxy !== "object" || !proxy.name) return false;
      const name = String(proxy.name).trim();
      if (!name) return false;
      if (!FILTER_INFO_NODES) return true;
      if (infoNodePattern.test(name)) return false;
      if (proxy.server && dummyServerPattern.test(String(proxy.server).trim())) return false;
      return true;
    }

    let filteredProxies = nodes.filter(isUsableProxy);
    if (filteredProxies.length === 0 && rawProxies.length > 0 && !hasProviders) {
      filteredProxies = nodes.filter(p => p && typeof p === "object" && String(p.name || "").trim());
    }

    const seenProxyNames = new Set();
    const validProxyNames = [];
    const cleanProxies = [];
    const renameMap = Object.create(null);

    filteredProxies.forEach(proxy => {
      // UDP 能力由订阅声明。
      const originalName = String(proxy.name);
      let safeName = originalName.trim();

      if (isReservedOrManagedName(safeName)) {
        safeName = safeName + " 节点";
      }
      let idx = 2;
      const baseName = safeName;
      while (seenProxyNames.has(safeName) || isReservedOrManagedName(safeName)) {
        safeName = `${baseName} (${idx++})`;
      }

      if (safeName !== originalName && !seenProxyNames.has(originalName) && !renameMap[originalName]) {
        renameMap[originalName] = safeName;
      }

      proxy.name = safeName;
      seenProxyNames.add(safeName);
      validProxyNames.push(safeName);
      cleanProxies.push(proxy);
    });

    // 保留节点、中转及订阅下载依赖的原组。只复制可达依赖，不把原业务面板混入新面板。
    const originalGroups = new Map((Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [])
      .filter(g => g && g.name).map(g => [g.name, g]));
    const retainedGroups = [];
    const retainedNames = new Map();
    const visiting = new Set();
    const occupied = new Set([...managedGroupSet, ...validProxyNames, ...originalGroups.keys()]);
    function resolveLink(name) {
      if (typeof name !== "string" || !name) return name;
      if (visiting.has(name)) throw new Error("中转策略组循环引用: " + name);
      if (retainedNames.has(name)) return retainedNames.get(name);
      const group = originalGroups.get(name);
      if (!group) return renameMap[name] || name;
      let alias = name;
      if (isReservedOrManagedName(alias) || seenProxyNames.has(alias)) {
        alias = "中转 · " + name;
        while (occupied.has(alias)) alias += "·";
      }
      occupied.add(alias);
      visiting.add(name);
      const saved = Object.assign({}, group, { name: alias, hidden: true });
      if (Array.isArray(group.proxies)) saved.proxies = group.proxies.map(resolveLink);
      if (group["default"]) saved["default"] = resolveLink(group["default"]);
      visiting.delete(name);
      retainedNames.set(name, alias);
      retainedGroups.push(saved);
      return alias;
    }
    function fixLink(obj, field) {
      if (obj && obj[field]) obj[field] = resolveLink(obj[field]);
    }
    cleanProxies.forEach(p => fixLink(p, "dialer-proxy"));
    providerNames.forEach(name => {
      const p = config["proxy-providers"][name];
      if (!p) return;
      fixLink(p, "proxy");
      fixLink(p.override, "dialer-proxy");
      if (Array.isArray(p.payload)) p.payload.forEach(node => fixLink(node, "dialer-proxy"));
    });

    if (rawProxies.length > 0) {
      config["proxies"] = cleanProxies;
    }

    // ================================================================
    // 6. 图标系统（支持一键切换至个人 GitHub 自建图标仓库，自动清洗路径格式）
    // ================================================================

    const cleanCustomRepo = String(CUSTOM_ICON_REPO || "")
      .trim()
      .replace(/^https?:\/\/github\.com\//i, "")
      .replace(/\.git$/i, "")
      .replace(/^\/+|\/+$/g, "");
    const cleanCustomRef = String(CUSTOM_ICON_REF || "main").trim() || "main";
    const cleanCustomDir = String(CUSTOM_ICON_DIR || "").trim().replace(/^\/+|\/+$/g, "");

    const customIconBaseURL = cleanCustomRepo
      ? `https://${CDN_HOST}/gh/${cleanCustomRepo}@${cleanCustomRef}/${cleanCustomDir ? cleanCustomDir + "/" : ""}`
      : "";

    const iconBaseURL =
      customIconBaseURL ||
      `https://${CDN_HOST}/gh/n0de-sudo/Perfect-Rules@${ICON_REPO_REF}/Clash/icons/`;
    const vergeBase =
      customIconBaseURL ||
      `https://${CDN_HOST}/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/`;
    const qureBase =
      customIconBaseURL ||
      `https://${CDN_HOST}/gh/Koolson/Qure@master/IconSet/Color/`;

    const customIconMap = {
      "一键代理": vergeBase + "link.svg",
      "Google": vergeBase + "google.svg",
      "节点选择": vergeBase + "adjust.svg",
      "网络检测": qureBase + "Speedtest.png",
      "加拿大": qureBase + "Canada.png",
      "英国": qureBase + "United_Kingdom.png",
      "其他地区": qureBase + "United_Nations.png"
    };

    const flclashMap = {
      "国内直连": "China.png",
      "AI": "AI.png",
      "YouTube": "YouTube.png",
      "X": "X.png",
      "Meta": "Meta.png",
      "Discord": "Discord.png",
      "Reddit": "Reddit.png",
      "GitHub": "GitHub.png",
      "Netflix": "Netflix.png",
      "Spotify": "Spotify.png",
      "Steam": "Steam.png",
      "Telegram": "Telegram.png",
      "TikTok": "TikTok.png",
      "Apple": "Apple.png",
      "Microsoft": "Microsoft.png",
      "香港": "Hong_Kong.png",
      "台湾": "Taiwan.png",
      "日本": "Japan.png",
      "新加坡": "Singapore.png",
      "韩国": "Korea.png",
      "美国": "United_States.png"
    };

    const svgMap = {
      "自动选择": vergeBase + "speed.svg",
      "故障转移": vergeBase + "ambulance.svg",
      "广告过滤": vergeBase + "bug.svg",
      "全局直连": vergeBase + "link.svg"
    };

    const fallbackSvgPool = [
      "adjust.svg", "speed.svg", "ambulance.svg",
      "bug.svg", "fish.svg", "block.svg"
    ].map(f => vergeBase + f);

    const usedIconUrls = new Set();

    function getUniqueIconUrl(group) {
      const name = group.name;

      if (
        group.hidden && (group.name.startsWith("自动回退 · ") ||
        name.endsWith("-自动选择") || name.endsWith("低倍自动") || name.endsWith("全量自动"))
      ) {
        return svgMap["自动选择"];
      }

      let url = null;
      if (customIconMap[name]) {
        url = customIconMap[name];
      } else if (flclashMap[name]) {
        url = iconBaseURL + flclashMap[name];
      } else if (svgMap[name]) {
        url = svgMap[name];
      }

      if (url && !usedIconUrls.has(url)) {
        usedIconUrls.add(url);
        return url;
      }

      for (const candidate of fallbackSvgPool) {
        if (!usedIconUrls.has(candidate)) {
          usedIconUrls.add(candidate);
          return candidate;
        }
      }

      return fallbackSvgPool[0];
    }

    // ================================================================
    // 7. 地区与倍率筛选
    // ================================================================

    // 美国 + CA（加州）不应同时落入加拿大组：覆盖 US-CA / 美国CA01 / 美西-CA / 🇺🇸 CA / United States CA 及加州城市名
    const usCaliforniaExcludeRe2 =
      "(?:^|[^a-zA-Z0-9])(?:US|USA)[-_ ]?CA(?:\\d|[^a-zA-Z]|$)" +
      "|(?:🇺🇸|美国|美國|美西|美东)(?:[^\\n]*?[^a-zA-Z0-9])?CA(?:\\d|[^a-zA-Z]|$)" +
      "|United\\s*States[^\\n]*?[^a-zA-Z0-9]CA(?:\\d|[^a-zA-Z]|$)" +
      "|Los\\s*Angeles|San\\s*Jose|San\\s*Francisco|Silicon|洛杉矶|圣何塞|聖何塞|硅谷";

    // 倍率 > 1 的数值（支持 1.10x / x1.50 / 2x / 10倍 / 倍率: 2 等，同时保护 0.5x 与 1.0x）
    const highNumRe2 = "(?:(?:[2-9]\\d*|1\\d+)(?:\\.\\d+)?|1\\.\\d*[1-9]\\d*)";
    const highMultRe2 =
      `(?:^|[^a-zA-Z0-9.])(?:(?:[x×]|倍率\\s*[:：]?)\\s*${highNumRe2}|${highNumRe2}\\s*(?:[x×]|倍))(?:[^a-zA-Z0-9]|$)`;
    const overTwoRe2 = highMultRe2.split(highNumRe2).join("(?:(?:[3-9]\\d*|[12]\\d+)(?:\\.\\d+)?|2\\.\\d*[1-9]\\d*)");
    const extraExitPattern = new RegExp(extraExits, "i");
    const allFlags = REGION_DEFS.map(d => d.flag).join("|");
    const allFullTokens = REGION_DEFS.flatMap(d => d.fullTokens).join("|");
    const allShortCodes = REGION_DEFS.flatMap(d => d.shortCodes).join("|");
    const unifiedTransitHead =
      `(?:(?:(?:${allFlags})\\s*)?(?:${allFullTokens}|${allShortCodes})|${allFlags})`;

    const arrowAnyPattern = /(?:->|-->|=>|→|➜|➔)/;
    const destinationTokenPattern = /[a-zA-Z\u4e00-\u9fff]|[\uD83C][\uDDE6-\uDDFF]/;
    const viaNonDestNoisePattern =
      /(?:到|至|往|去|的|中转|中轉|入口|转发|轉發|专线|專線|直连|直連|节点|節點|线路|線路|优化|優化|高速|原生|家宽|家寬|解锁|解鎖|流媒体|流媒體|倍率\s*[:：]?\s*\d+(?:\.\d+)?)|(?:^|[^a-zA-Z0-9.])(?:[xX×]\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:[xX×]|倍))(?=[^a-zA-Z0-9]|$)|(?:^|[^a-zA-Z])(?:IPLC|IEPL|BGP|CN2|GIA|AnyTLS|VLESS|VMess|Trojan|SSR?|HY2|Hysteria2?)(?=[^a-zA-Z]|$)/gi;

    const transitArrowPattern = new RegExp(
      `(^|[^a-zA-Z0-9])${unifiedTransitHead}${arrowSuffixRe2}`,
      "gi"
    );
    const transitWordPattern = new RegExp(
      `(^|[^a-zA-Z0-9])${unifiedTransitHead}\\s*(?:中转|中轉|入口|转发|轉發)`,
      "gi"
    );
    const viaRegionPattern = new RegExp(
      `(?:经由|通过|经)\\s*(?:(?:${allFlags})\\s*)?(?:${allFullTokens}|(?:${allShortCodes})(?=\\d|[^a-zA-Z]|$)|${allFlags})`,
      "gi"
    );
    const usMarkerPattern = new RegExp(regionCorePatterns["美国"], "i");

    // 歧义词防护（仅静态识别）：America 默认视为美国，但名字含“南美/拉美/中美洲/South|Latin|Central America”时不算；
    // SEA 默认视为西雅图，但名字含“东南亚/Southeast Asia”时不算。
    // 动态订阅在改名阶段消除常见歧义。
    const southAmericaHintRe = /南美|拉美|拉丁美洲|中美洲|(?:South|Latin|Central)\s*America/i;
    const southeastAsiaHintRe = /东南亚|(?:South\s*East|Southeast)\s*Asia/i;
    const americaTokenRe = /America/gi;
    const seaTokenRe = /(^|[^a-zA-Z0-9])SEA(?=\d|[^a-zA-Z]|$)/gi;

    function neutralizeAmbiguousUSTokens(text) {
      let t = String(text);
      if (southAmericaHintRe.test(t)) t = t.replace(americaTokenRe, " ");
      if (southeastAsiaHintRe.test(t)) t = t.replace(seaTokenRe, "$1 ");
      return t;
    }

    function findLastRegionMatch(text) {
      let bestRegion = null;
      let bestIndex = -1;

      for (let i = 0; i < namedRegions.length; i++) {
        const region = namedRegions[i];
        const regex = new RegExp(regionCorePatterns[region], "gi");
        let match;
        while ((match = regex.exec(text)) !== null) {
          if (match.index > bestIndex) {
            bestIndex = match.index;
            bestRegion = region;
          }
          if (match[0].length === 0) regex.lastIndex++;
        }
      }

      return bestRegion;
    }

    function detectRegion(proxyName) {
      const original = neutralizeAmbiguousUSTokens(proxyName);
      transitArrowPattern.lastIndex = 0;
      const hadTransitArrow = transitArrowPattern.test(original);
      transitArrowPattern.lastIndex = 0;

      // 明确箭头中转（如“香港→德国 01”“香港→日本 01”）：严格按最后一个箭头右侧落地归类
      if (hadTransitArrow) {
        const arrowParts = original.split(arrowAnyPattern);
        let afterArrow = arrowParts[arrowParts.length - 1] || "";

        if (usMarkerPattern.test(afterArrow)) {
          afterArrow = afterArrow.replace(/(^|[^a-zA-Z0-9])CA(?=\d|[^a-zA-Z]|$)/gi, "$1");
        }

        const fromExit = findLastRegionMatch(afterArrow);
        if (fromExit) return fromExit;

        if (destinationTokenPattern.test(afterArrow)) {
          return "其他地区";
        }
      }

      viaRegionPattern.lastIndex = 0;
      const hadViaTransit = viaRegionPattern.test(original);
      viaRegionPattern.lastIndex = 0;

      let normalized = original
        .replace(transitArrowPattern, "$1 ")
        .replace(transitWordPattern, "$1 ")
        .replace(viaRegionPattern, " ");

      if (usMarkerPattern.test(normalized)) {
        normalized = normalized.replace(/(^|[^a-zA-Z0-9])CA(?=\d|[^a-zA-Z]|$)/gi, "$1");
      }

      const fromStripped = findLastRegionMatch(normalized);
      if (fromStripped) return fromStripped;
      if (normalized !== original && extraExitPattern.test(normalized)) return "其他地区";
      // 明确“经由/通过/经”中转且剥离后仍含冷门落地名（如“经香港到德国”），直接归入其他地区
      if (hadViaTransit) {
        const strippedDest = normalized.replace(viaNonDestNoisePattern, " ");
        if (destinationTokenPattern.test(strippedDest)) {
          return "其他地区";
        }
      }

      const fromOriginal = findLastRegionMatch(original);
      return fromOriginal || "其他地区";
    }

    function getMultiplierWeight(name) {
      const str = String(name);
      const prefixMatch = str.match(/(?:^|[^a-zA-Z0-9.])[xX×]\s*(\d+(?:\.\d+)?)(?:[^a-zA-Z0-9]|$)/);
      if (prefixMatch) return parseFloat(prefixMatch[1]);
      const suffixMatch = str.match(/(?:^|[^a-zA-Z0-9.])(\d+(?:\.\d+)?)\s*(?:[xX×]|倍)(?:[^a-zA-Z0-9]|$)/);
      if (suffixMatch) return parseFloat(suffixMatch[1]);
      const labelMatch = str.match(/倍率\s*[:：]?\s*(\d+(?:\.\d+)?)/);
      if (labelMatch) return parseFloat(labelMatch[1]);
      return 1;
    }

    const regionNodes = {};
    regionOrder.forEach(r => { regionNodes[r] = []; });

    validProxyNames.forEach(name => {
      regionNodes[detectRegion(name)].push(name);
    });

    const regionGroups = [];
    const regionAutoGroups = [];

    // 美国分层只用于自动优选。标签是供应商的描述，不证明实际出口信誉。
    // 不把“原生”“双 ISP”“解锁”“优化”等单独当作纯净证明。
    const usLabels = [
      "纯净|純淨|干净|乾淨|低风险|低風險|Clean[-_ ]*IP|IP[-_ ]*Clean|Low[-_ ]*Risk",
      "家宽|家寬|家庭宽带|家庭寬帶|住宅|住家|家用宽带|Residential|Home[-_ ]*(?:IP|Broadband)"
    ];
    const usNegative = [
      "(?:非|不|无|無|假|伪|偽|非真实|非真實)\\s*(?:" + usLabels.join("|") + ")",
      "不干净|不乾淨|污染|高风险|高風險|黑名单|黑名單|脏IP|髒IP|Dirty[-_ ]*IP|High[-_ ]*Risk",
      "(?:纯净度|純淨度)\\s*[:：]?\\s*(?:低|差|一般|\\d)",
      "(?:non|not|fake)[-_ ]*(?:residential|clean|home[-_ ]*ip)"
    ].join("|");
    const usNegativeTest = new RegExp(usNegative, "i");
    const usLabelTests = usLabels.map(pattern => new RegExp(pattern, "i"));
    function usRank(name) {
      if (usNegativeTest.test(name)) return 2;
      const rank = usLabelTests.findIndex(re => re.test(name));
      return rank < 0 ? 2 : rank;
    }

    // 兼容不支持前瞻的正则实现。覆盖标签在地区前后及 US家宽、纯净US 等紧邻写法。
    function usLabelFilter(label) {
      const us = "(?:" + regionCorePatterns["美国"] + ")";
      const codes = "(?:" + REGION_DEFS.find(d => d.name === "美国").shortCodes.join("|") + ")";
      const tag = "(?:" + label + ")";
      return buildRe2([
        us + ".*" + tag, tag + ".*" + us,
        "(?:^|[^a-zA-Z0-9])" + codes + tag,
        tag + codes + "(?:[^a-zA-Z]|$)"
      ]);
    }

    function addUsGroups(selector, eligible) {
      const baseExclude = FILTER_INFO_NODES ? [infoRe2Core] : [];
      if (hasProviders) {
        selector.use = providerNames.slice();
        selector.filter = buildRe2([regionCorePatterns["美国"]]);
        if (baseExclude.length) selector["exclude-filter"] = buildRe2(baseExclude);
      }
      if (CAP_AUTO_AT_2X) baseExclude.push(overTwoRe2);
      const choices = [];
      // 每档优先低倍，较高倍率只在该档低倍不可用时参与。最后一档保留原美国组全量候选。
      for (let tier = 0; tier < 3; tier++) {
        const tagged = tier < 2;
        const statics = tagged ? eligible.filter(n => usRank(n) === tier) : eligible;
        const exclude = baseExclude.slice();
        if (tagged) exclude.push(usNegative);
        if (tier === 1) exclude.push(usLabels[0]);
        const prefix = tagged ? usTierNames[tier] : "美国-";
        const filter = tagged ? usLabelFilter(usLabels[tier]) : selector.filter;
        const low = statics.filter(n => getMultiplierWeight(n) <= 1);
        const preferLow = !hasProviders || EXCLUDE_HIGH_MULT_IN_PROVIDER_AUTO;
        for (const lowOnly of (preferLow ? [true, false] : [false])) {
          const pool = lowOnly ? low : statics;
          if (!hasProviders && (!pool.length || (!lowOnly && preferLow && low.length === pool.length))) continue;
          const group = {
            name: prefix + (lowOnly ? "低倍自动" : "全量自动"),
            type: "url-test", url: TEST_URL, interval: 300, timeout: 5000,
            tolerance: 50, lazy: !PREWARM_PROVIDER_FALLBACK, hidden: true
          };
          if (pool.length) group.proxies = pool;
          if (hasProviders) {
            group.use = providerNames.slice();
            group.filter = filter;
            const excluded = lowOnly ? exclude.concat([highMultRe2]) : exclude;
            if (excluded.length) group["exclude-filter"] = buildRe2(excluded);
            if (tagged || lowOnly || BLOCK_EMPTY_REGION || CAP_AUTO_AT_2X) group["empty-fallback"] = "REJECT";
          }
          choices.push(group.name);
          regionAutoGroups.push(group);
        }
      }
      regionAutoGroups.push({
        name: "美国-自动选择", type: "fallback", proxies: choices.length ? choices : ["REJECT"],
        url: TEST_URL, interval: 300, timeout: 5000, lazy: !PREWARM_PROVIDER_FALLBACK, hidden: true
      });
    }

    regionOrder.forEach(region => {
      const preferClean = region === "美国" && US_CLEAN_FIRST;
      const uniqueNodes = uniq(regionNodes[region]).sort(
        (a, b) => (preferClean && usRank(a) - usRank(b)) || getMultiplierWeight(a) - getMultiplierWeight(b)
      );

      if (uniqueNodes.length === 0 && !hasProviders) return;

      const autoGroupName = `${region}-自动选择`;
      const autoEligible = uniqueNodes.filter(n => !CAP_AUTO_AT_2X || getMultiplierWeight(n) <= 2);
      const lowMultNodes = autoEligible.filter(n => getMultiplierWeight(n) <= 1);

      const selectGroup = {
        "name": region,
        "type": "select",
        "proxies": [autoGroupName].concat(uniqueNodes)
      };

      if (preferClean) {
        addUsGroups(selectGroup, autoEligible);
      } else if (!hasProviders) {
        // 纯静态订阅：优先测速 <= 1x；若全为高倍率则自动兜底纳入全部节点
        const autoStaticNodes = lowMultNodes.length ? lowMultNodes : (autoEligible.length ? autoEligible : ["REJECT"]);

        regionAutoGroups.push({
          "name": autoGroupName,
          "type": "url-test",
          "proxies": autoStaticNodes,
          "url": TEST_URL,
          "interval": 300,
          "timeout": 5000,
          "tolerance": 50,
          "lazy": true,
          "hidden": true
        });
      } else {
        // 动态/混合订阅配置
        selectGroup.use = providerNames.slice();
        // 说明：地区 select 组的成员里始终包含对应的自动选择组，本身不会为空，因此无需设置 empty-fallback；
        // 空地区由下方 url-test 自动组的 empty-fallback 落到 REJECT（BLOCK_EMPTY_REGION），不会回落到 DIRECT。

        const infoPart = FILTER_INFO_NODES ? [infoRe2Core] : [];
        const regionFilterRe2 =
          region === "其他地区" ? null : buildRe2([regionCorePatterns[region]]);

        let excludeParts;
        if (region === "其他地区") {
          // 中转入口已插入零宽空格，不含连续地区词，因此“香港→德国”会直接落入此组
          excludeParts = infoPart.concat(namedRegions.map(r => regionCorePatterns[r]));
        } else {
          selectGroup.filter = regionFilterRe2;
          excludeParts = infoPart.slice();
          if (region === "加拿大") excludeParts.push(usCaliforniaExcludeRe2);
        }

        if (excludeParts.length > 0) {
          selectGroup["exclude-filter"] = buildRe2(excludeParts);
        }
        if (CAP_AUTO_AT_2X) excludeParts.push(overTwoRe2);

        if (EXCLUDE_HIGH_MULT_IN_PROVIDER_AUTO) {
          // 动态订阅错峰双层降级兜底：
          // 默认 lazy: true 避免空闲地区后台耗电；如需消除全高倍首包 REJECT，开启顶部 PREWARM_PROVIDER_FALLBACK
          const fallbackLazy = !PREWARM_PROVIDER_FALLBACK;
          const lowAutoName = `${region}-低倍自动`;
          const allAutoName = `${region}-全量自动`;

          const lowAutoGroup = {
            "name": lowAutoName,
            "type": "url-test",
            "use": providerNames.slice(),
            "url": TEST_URL,
            "interval": 180,
            "timeout": 5000,
            "tolerance": 50,
            "lazy": fallbackLazy,
            "hidden": true,
            "empty-fallback": "REJECT"
          };
          if (lowMultNodes.length > 0) lowAutoGroup.proxies = lowMultNodes;
          if (regionFilterRe2) lowAutoGroup.filter = regionFilterRe2;
          lowAutoGroup["exclude-filter"] = buildRe2(excludeParts.concat([highMultRe2]));

          const allAutoGroup = {
            "name": allAutoName,
            "type": "url-test",
            "use": providerNames.slice(),
            "url": TEST_URL,
            "interval": 300,
            "timeout": 5000,
            "tolerance": 50,
            "lazy": true,
            "hidden": true
          };
          if (autoEligible.length > 0) allAutoGroup.proxies = autoEligible;
          if (regionFilterRe2) allAutoGroup.filter = regionFilterRe2;
          if (excludeParts.length > 0) allAutoGroup["exclude-filter"] = buildRe2(excludeParts);
          if (BLOCK_EMPTY_REGION) allAutoGroup["empty-fallback"] = "REJECT";

          const fallbackAutoGroup = {
            "name": autoGroupName,
            "type": "fallback",
            "proxies": [lowAutoName, allAutoName],
            "url": TEST_URL,
            "interval": 600,
            "timeout": 5000,
            "lazy": fallbackLazy,
            "hidden": true
          };
          if (BLOCK_EMPTY_REGION) fallbackAutoGroup["empty-fallback"] = "REJECT";

          regionAutoGroups.push(fallbackAutoGroup, lowAutoGroup, allAutoGroup);
        } else {
          const autoGroup = {
            "name": autoGroupName,
            "type": "url-test",
            "use": providerNames.slice(),
            "url": TEST_URL,
            "interval": 300,
            "timeout": 5000,
            "tolerance": 50,
            "lazy": true,
            "hidden": true
          };
          if (autoEligible.length > 0) autoGroup.proxies = autoEligible;
          if (regionFilterRe2) autoGroup.filter = regionFilterRe2;
          if (excludeParts.length > 0) autoGroup["exclude-filter"] = buildRe2(excludeParts);
          if (BLOCK_EMPTY_REGION) autoGroup["empty-fallback"] = "REJECT";

          regionAutoGroups.push(autoGroup);
        }
      }

      regionGroups.push(selectGroup);
    });
    regionAutoGroups.forEach(g => { g["expected-status"] = "204"; });

    const availableRegions = regionGroups.map(g => g.name);
    const availableRegionSet = new Set(availableRegions);

    // ================================================================
    // 8. 业务组与主控组（固定统一分组架构，覆写接管原订阅代理组）
    // ================================================================

    const domesticDirectGroup = {
      "name": "国内直连",
      "type": "select",
      "proxies": ["DIRECT"]
    };

    // 动态集合的节点在 JS 执行后才加载。相同偏好顺序复用隐藏的 fallback。
    // 只检查各地区自动组，避免把某个业务手动选中的节点切走或退回直连。
    const autoRoutes = [];
    const routeNames = new Map();
    // 直接检查各地区的测速子组。嵌套 fallback 在首次探测时可能先命中空的低倍组，
    // 导致有可用节点的首选地区被误判为离线，直到下一轮健康检查。
    const autoByName = new Map(regionAutoGroups.map(g => [g.name, g]));
    function routeCandidates(region) {
      const name = region + "-自动选择";
      const group = autoByName.get(name);
      return group && group.type === "fallback" ? group.proxies : [name];
    }
    function regionChoices(orderedRegions) {
      if (!hasProviders || !AUTO_REGION_FALLBACK || orderedRegions.length < 2) return orderedRegions;
      const key = orderedRegions.join("|");
      if (!routeNames.has(key)) {
        let label = "自动回退 · " + orderedRegions.slice(0, 2).join("→") + "…";
        while (seenProxyNames.has(label) || retainedGroups.some(g => g.name === label) ||
               autoRoutes.some(g => g.name === label)) label += "·";
        occupied.add(label);
        routeNames.set(key, label);
        autoRoutes.push({
          name: label, type: "fallback", hidden: true,
          proxies: orderedRegions.flatMap(routeCandidates),
          url: TEST_URL, interval: 300, timeout: 5000, lazy: true, "expected-status": "204"
        });
      }
      return [routeNames.get(key)].concat(orderedRegions);
    }

    // 仅 MATCH 兜底。业务组各自独立，不能引用「一键代理」。
    const mainSelector = {
      name: "一键代理", type: "select",
      proxies: regionChoices(availableRegions).concat(["国内直连"])
    };

    const businessFallbackOrder = {
      "AI": ["美国", "新加坡", "台湾", "日本", "英国", "加拿大", "韩国", "其他地区", "香港"],
      "TikTok": ["日本", "台湾", "新加坡", "美国", "韩国", "英国", "加拿大", "其他地区", "香港"],
      "YouTube": ["香港", "新加坡", "台湾", "日本", "美国", "韩国", "英国", "加拿大", "其他地区"],
      "Google": ["新加坡", "香港", "台湾", "日本", "美国", "韩国", "英国", "加拿大", "其他地区"]
    };

    function createBusinessGroup(name) {
      const first = BUSINESS_DEFAULTS[name];
      const preferredOrder = uniq([first].concat(businessFallbackOrder[name] || regionOrder));
      const orderedRegions = preferredOrder.filter(r => availableRegionSet.has(r));

      const proxies = first === "国内直连"
        ? ["国内直连"].concat(orderedRegions)
        : regionChoices(orderedRegions).concat(["国内直连"]);

      return { "name": name, "type": "select", "proxies": proxies };
    }

    const businessGroups = businessGroupNames.map(createBusinessGroup);

    const adBlockGroup = {
      "name": "广告过滤",
      "type": "select",
      "proxies": ["REJECT", "PASS", "DIRECT"] // PASS 关闭过滤，继续后续分流
    };

    // ================================================================
    // 9. 组装代理组、分配图标和检查引用
    // ================================================================

    config["proxy-groups"] = [mainSelector]
      .concat(businessGroups)
      .concat([adBlockGroup])
      .concat(regionGroups)
      .concat([domesticDirectGroup])
      .concat(regionAutoGroups, autoRoutes);

    config["proxy-groups"].forEach(group => {
      group.icon = getUniqueIconUrl(group);

      if (Array.isArray(group.proxies)) {
        group.proxies = uniq(group.proxies).filter(p => p !== group.name);
      }
    });
    config["proxy-groups"].push(...retainedGroups);
    // 检查静态节点 → 中转组 → 节点形成的显式回路。动态集合内部的依赖只能在加载后检查。
    const links = new Map();
    cleanProxies.forEach(p => {
      if (p["dialer-proxy"]) links.set(p.name, [p["dialer-proxy"]]);
    });
    config["proxy-groups"].forEach(g => {
      if (Array.isArray(g.proxies)) links.set(g.name, g.proxies);
    });
    const checked = new Set();
    function checkLink(name) {
      if (checked.has(name) || !links.has(name)) return;
      if (visiting.has(name)) throw new Error("节点或中转组循环引用: " + name);
      visiting.add(name);
      links.get(name).forEach(checkLink);
      visiting.delete(name);
      checked.add(name);
    }
    cleanProxies.filter(p => p["dialer-proxy"]).forEach(p => checkLink(p.name));

    const validTargets = new Set([
      "DIRECT", "REJECT", "REJECT-DROP", "PASS", "COMPATIBLE", "GLOBAL"
    ]);

    validProxyNames.forEach(n => validTargets.add(n));
    config["proxy-groups"].forEach(g => validTargets.add(g.name));

    config["proxy-groups"].forEach(group => {
      if (retainedGroups.includes(group)) return;
      const usesProvider = Array.isArray(group.use) && group.use.length > 0;

      if (Array.isArray(group.proxies)) {
        group.proxies = group.proxies.filter(p => validTargets.has(p));

        if (group.proxies.length === 0) {
          if (usesProvider) {
            delete group.proxies;
          } else {
            group.proxies = group.name === "广告过滤" ? ["REJECT"] : ["DIRECT"];
          }
        }
      } else if (!usesProvider) {
        group.proxies = group.name === "广告过滤" ? ["REJECT"] : ["DIRECT"];
      }
    });

    // ================================================================
    // 10. 路由规则（MetaCubeX 官方 MRS + AWAvenue 中文去广告 + 白名单 + 双端进程直连）
    // ================================================================

    const mrsBaseURL =
      `https://${CDN_HOST}/gh/MetaCubeX/meta-rules-dat@meta/geo/`;

    function createMrsProvider(subPath, behavior, localFilename) {
      return {
        "type": "http",
        "behavior": behavior,
        "format": "mrs",
        "url": mrsBaseURL + subPath,
        "path": "./ruleset/" + localFilename,
        "interval": 86400
      };
    }

    // 内置域名不依赖远程规则的更新进度，优先于 Meta、X、Google 等平台规则。
    const aiSuffixes = uniq([
      ...AI_EXTRA_SUFFIXES,
      // OpenAI / ChatGPT / Codex / Sora
      "openai.com", "openai.org", "chatgpt.com", "chat.com", "oaistatic.com",
      "oaiusercontent.com", "oaistatsig.com", "sora.com", "searchgpt.com",
      "chatgpt.livekit.cloud", "openai.com.cdn.cloudflare.net", "openai.azure.com",
      // Claude / Claude Code
      "anthropic.com", "anthropic.team", "claude.ai", "claude.com", "claude.app",
      "claude.dev", "claude.new", "claude.site", "claudeusercontent.com",
      "claudemcpcontent.com", "claudemcpclient.com", "claudepages.dev", "clau.de",
      // Gemini / AI Studio / NotebookLM / DeepMind / Antigravity
      "gemini.google.com", "gemini.google", "gemini.gstatic.com", "bard.google.com",
      "ai.google.dev", "aistudio.google.com", "ai.studio", "makersuite.google.com",
      "notebooklm.google.com", "notebooklm.google", "notebook.google.com", "notebook.google",
      "labs.google", "labs.google.com", "deepmind.google", "deepmind.com", "gemma.ai",
      "generativeai.google", "jules.google", "jules.google.com", "flow.google",
      "flow.google.com", "opal.google", "opal.google.com", "stitch.withgoogle.com",
      "antigravity.google", "antigravity.google.com", "antigravity-unleash.goog",
      "antigravity.static.usercontent.goog", "generativelanguage.googleapis.com",
      "notebooklm.googleapis.com", "notebooklm-pa.googleapis.com", "aida.googleapis.com",
      "aisandbox-pa.googleapis.com", "proactivebackend-pa.googleapis.com",
      "robinfrontend-pa.googleapis.com", "labstailwind.pa.googleapis.com",
      "cloudaicompanion.googleapis.com", "cloudcode-pa.googleapis.com", "aiplatform.googleapis.com",
      "daily-cloudcode-pa.googleapis.com", "aicode.googleapis.com", "antigravity.googleapis.com",
      "antigravity-pa.googleapis.com", "appsgenaiserver-pa.googleapis.com",
      // xAI / Meta AI，优先于 X 与 Meta 的综合规则
      "x.ai", "grok.com", "grok.x.com", "grokipedia.com", "grokbot.com",
      "meta.ai", "ai.meta.com", "aidemos.meta.com", "metaaiusercontent.com",
      "metaaivm.com", "llama.com",
      // Copilot / GitHub Copilot / 专用编程助手
      "copilot.microsoft.com", "copilot.cloud.microsoft", "githubcopilot.com",
      "copilot-proxy.githubusercontent.com", "copilot-telemetry.githubusercontent.com",
      "copilot-telemetry-service.githubusercontent.com", "copilot-workspace.githubnext.com",
      "cursor.com", "cursor.sh", "cursorapi.com", "cursor-cdn.com", "cursorvm.com",
      "windsurf.com", "windsurf.build", "codeium.com", "codeiumdata.com", "kiro.dev",
      "coderabbit.ai", "devin.ai", "deepwiki.com", "deepwiki.org", "jetbrains.ai",
      "context7.com", "crewai.com", "anythingllm.com", "agentclientprotocol.com",
      "bolt.new", "v0.app", "tabnine.com", "augmentcode.com", "replit.com",
      "grazie.ai", "cline.bot", "opencode.ai", "aider.chat", "lovable.dev", "v0.dev",
      // 搜索、推理 API、模型托管
      "perplexity.ai", "perplexity.com", "pplx.ai", "poe.com", "poecdn.net",
      "mistral.ai", "cohere.ai", "cohere.com", "groq.com", "cerebras.ai",
      "openrouter.ai", "huggingface.co", "hf.co", "hf.space", "ollama.com",
      "lmstudio.ai", "together.ai", "together.xyz", "replicate.com", "replicate.delivery",
      "fireworks.ai", "fal.ai", "fal.run", "langchain.com", "gateway.ai.cloudflare.com",
      "arena.ai", "artificialanalysis.ai", "duck.ai", "h2o.ai", "mozilla.ai",
      "nousresearch.com", "chutes.ai", "jasper.ai", "character.ai", "characterai.io",
      "you.com", "phind.com", "pi.ai", "inflection.ai", "gptzero.me", "deepgram.com",
      "assemblyai.com", "descript.com", "synthesia.io", "notdiamond.ai", "ai21.com",
      // 图像、音视频与语音
      "midjourney.com", "stability.ai", "dreamstudio.ai", "ideogram.ai", "bfl.ai",
      "blackforestlabs.ai", "leonardo.ai", "runwayml.com", "lumalabs.ai", "pika.art",
      "suno.com", "suno.ai", "udio.com", "elevenlabs.io", "elevenlabs.com",
      "elevenlabsusercontent.com", "comfy.org", "comfyregistry.org", "novelai.net",
      "clipdrop.co", "magnific.com", "openart.ai", "krea.ai", "recraft.ai",
      "playground.com", "dreamgen.com", "comfyci.org", "elevenreader.io"
    ]);
    const aiExact = [
      "openaiapi-site.azureedge.net", "openaiassets.blob.core.windows.net",
      "openaicom.imgix.net", "production-openaicom-storage.azureedge.net",
      "ppl-ai-file-upload.s3.amazonaws.com", "pplx-res.cloudinary.com",
      "production-copilot-host-westus.webpubsub.azure.com",
      "copilotprodattachments.blob.core.windows.net"
    ];
    ["alkalicore-pa", "alkalimakersuite-pa", "webchannel-alkalimakersuite-pa",
     "geminiweb-pa", "appsgenaiserver-pa", "aicode"].forEach(service => {
      aiExact.push(service + ".clients.google.com", service + ".clients6.google.com");
    });
    // 只加入特定区域的推理端点，不匹配整个 AWS 或 Google Cloud。
    ["us-east-1", "us-east-2", "us-west-2", "ca-central-1", "eu-central-1",
     "eu-west-1", "eu-west-2", "eu-west-3", "ap-northeast-1", "ap-northeast-2",
     "ap-southeast-1", "ap-southeast-2", "ap-south-1"].forEach(region => {
      aiExact.push("bedrock-runtime." + region + ".amazonaws.com");
    });
    ["us-central1", "us-east1", "us-east4", "us-east5", "us-west1", "us-west4",
     "europe-west1", "europe-west2", "europe-west4", "europe-west9", "asia-east1",
     "asia-northeast1", "asia-northeast3", "asia-southeast1", "australia-southeast1"]
      .forEach(region => aiExact.push(region + "-aiplatform.googleapis.com"));
    const aiProvider = {
      type: "inline", behavior: "domain",
      payload: aiSuffixes.map(d => "+." + d).concat(aiExact)
    };

    const ruleProviders = {
      "AI": aiProvider,
      "X": createMrsProvider("geosite/twitter.mrs", "domain", "twitter.mrs"),
      "Meta": createMrsProvider("geosite/meta.mrs", "domain", "meta.mrs"),
      "Discord": createMrsProvider("geosite/discord.mrs", "domain", "discord.mrs"),
      "Reddit": createMrsProvider("geosite/reddit.mrs", "domain", "reddit.mrs"),
      "YouTube": createMrsProvider("geosite/youtube.mrs", "domain", "youtube.mrs"),
      "Google": createMrsProvider("geosite/google.mrs", "domain", "google.mrs"),
      "GoogleIP": createMrsProvider("geoip/google.mrs", "ipcidr", "google-ip.mrs"),
      "GitHub": createMrsProvider("geosite/github.mrs", "domain", "github.mrs"),
      "Netflix": createMrsProvider("geosite/netflix.mrs", "domain", "netflix.mrs"),
      "NetflixIP": createMrsProvider("geoip/netflix.mrs", "ipcidr", "netflix-ip.mrs"),
      "Spotify": createMrsProvider("geosite/spotify.mrs", "domain", "spotify.mrs"),
      "Steam": createMrsProvider("geosite/steam.mrs", "domain", "steam.mrs"),
      "Telegram": createMrsProvider("geosite/telegram.mrs", "domain", "telegram.mrs"),
      "TelegramIP": createMrsProvider("geoip/telegram.mrs", "ipcidr", "telegram-ip.mrs"),
      "TikTok": createMrsProvider("geosite/tiktok.mrs", "domain", "tiktok.mrs"),
      "Apple": createMrsProvider("geosite/apple.mrs", "domain", "apple.mrs"),
      "Microsoft": createMrsProvider("geosite/microsoft.mrs", "domain", "microsoft.mrs"),
      "NetworkTest": createMrsProvider("geosite/ookla-speedtest.mrs", "domain", "speedtest.mrs"),
      "Ads": createMrsProvider("geosite/category-ads-all.mrs", "domain", "ads.mrs"),
      "Private": createMrsProvider("geosite/private.mrs", "domain", "private.mrs"),
      "PrivateIP": createMrsProvider("geoip/private.mrs", "ipcidr", "private-ip.mrs"),
      "CN": createMrsProvider("geosite/cn.mrs", "domain", "cn.mrs"),
      "CNIP": createMrsProvider("geoip/cn.mrs", "ipcidr", "cn-ip.mrs")
    };

    // 不覆盖 AI 业务组，也不把规则集名加入策略组。合并匹配条件供分流及 QUIC 共用。
    let remoteAiMatch = "";
    if (AI_AUTO_UPDATE && AI_SOURCES.length) {
      const refs = uniq(AI_SOURCES).map(source => {
        const key = "AI-" + source;
        const provider = createMrsProvider("geosite/" + source + ".mrs", "domain", "ai-" + source + ".mrs");
        provider.interval = AI_UPDATE_INTERVAL;
        ruleProviders[key] = provider;
        return "(RULE-SET," + key + ")";
      });
      // 专项库里的共享遥测或通用中继域名也可能被无关应用使用。排除后继续普通分流。
      ruleProviders["AI-RemoteSkip"] = {
        type: "inline", behavior: "domain",
        payload: [
          "+.cn", "+.kuaishou.com", "+.kling-ai.com", "+.kwai.com",
          "+.sentry.io", "+.datadoghq.com", "+.browser-intake-datadoghq.com",
          "+.host.livekit.cloud", "+.turn.livekit.cloud"
        ]
      };
      remoteAiMatch = "AND,((OR,(" + refs.join(",") + ")),(NOT,((RULE-SET,AI-RemoteSkip))))";
    }

    if (ENABLE_CN_AD_RULE) {
      ruleProviders["AdsCN"] = {
        "type": "http",
        "behavior": "domain",
        "format": "mrs",
        "url": `https://${CDN_HOST}/gh/TG-Twilight/AWAvenue-Ads-Rule@main/Filters/AWAvenue-Ads-Rule-Clash.mrs`,
        "path": "./ruleset/ads-awavenue.mrs",
        "interval": 86400
      };
    }

    config["rule-providers"] = ruleProviders;

    const privateCidrs = [
      "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
      "100.64.0.0/10",
      "169.254.0.0/16",
      "224.0.0.0/4"
    ];

    // 核心免误伤直连域名（排在广告拦截之前，确保 WebDAV 与远程桌面绝对稳定）
    const criticalDirectDomainSuffixes = [
      "jianguoyun.com", "nutstore.net",
      "oray.com", "oray.net", "sunlogin.net",
      "todesk.com", "todesk.net", "anydesk.com",
      "teamviewer.com", "rustdesk.com",
      "parsecgaming.com", "parsec.cloud"
    ];

    // 用户自定义广告放行白名单（自动清理前后空格及多余前缀）
    const adWhitelistRules = uniq(
      (Array.isArray(AD_WHITELIST) ? AD_WHITELIST : [])
        .map(d => String(d || "").trim().replace(/^\+?\.+/, ""))
        .filter(Boolean)
    ).map(d => `DOMAIN-SUFFIX,${d},DIRECT`);

    // 放在广告过滤之后的直连域名（允许先拦截广告子域，正文依然直连）
    const postAdDirectDomainSuffixes = [
      "netease.com"
    ];

    const desktopProcesses = [
      "WeChat", "Weixin", "QQ",
      "SunloginClient", "ToDesk", "AnyDesk", "TeamViewer", "RustDesk",
      "DingTalk", "Feishu",
      "CloudMusic", "Bilibili", "BaiduNetdisk", "Thunder", "WeGame"
    ];

    const mobileAndExtraProcesses = [
      "Lark",
      "com.tencent.mm",
      "com.tencent.mobileqq",
      "com.alibaba.android.rimet",
      "com.ss.android.lark",
      "com.netease.cloudmusic",
      "tv.danmaku.bili",
      "tv.danmaku.bilibilihd",
      "com.baidu.netdisk",
      "nutstore.android",
      "youqu.android.todesk",
      "com.oray.sunlogin",
      "com.taobao.taobao",
      "com.eg.android.AlipayGphone"
    ];

    const processRules = desktopProcesses
      .flatMap(n => [`PROCESS-NAME,${n}.exe,DIRECT`, `PROCESS-NAME,${n},DIRECT`])
      .concat(mobileAndExtraProcesses.map(n => `PROCESS-NAME,${n},DIRECT`));

    // BT / PT 下载客户端进程直连（排在广告过滤之前，避免 Tracker 域名被广告库误杀；进程名大小写各生成一份以保证 Windows/Linux/macOS 都能命中）
    const btDesktopProcesses = [
      "qBittorrent", "qbittorrent-nox", "BitComet", "uTorrent", "BitTorrent",
      "Transmission", "transmission-qt", "transmission-daemon",
      "Deluge", "Vuze", "Tixati", "FrostWire", "rtorrent"
    ];
    const btMobileProcesses = [
      "org.proninyaroslav.libretorrent",
      "com.delphicoder.flud",
      "com.utorrent.client",
      "com.bittorrent.client",
      "com.frostwire.android"
    ];
    const btRules = ENABLE_BT_DIRECT
      ? uniq(btDesktopProcesses.flatMap(n => [n, n.toLowerCase()]))
          .flatMap(n => [`PROCESS-NAME,${n}.exe,DIRECT`, `PROCESS-NAME,${n},DIRECT`])
          .concat(btMobileProcesses.map(n => `PROCESS-NAME,${n},DIRECT`))
      : [];

    // 用户自定义规则校验：目标必须是已存在的策略组/节点/内置策略，且引用的 RULE-SET 必须已定义；
    // 无效条目跳过并告警，避免常见手误（规则类型 / 目标组 / 规则集名写错）导致配置加载失败；
    // 规则类型已在上方统一转为大写，此处按大写精确匹配白名单
    // 载荷基本校验：仅覆盖最常见且最容易写错的两类（CIDR 与端口），其余类型的载荷不校验
    const isValidCidr = p => {
      const m = /^([^/]+)\/(\d{1,3})$/.exec(p || "");
      if (!m) return false;
      const addr = m[1], len = Number(m[2]);
      if (addr.includes(":")) return /^[0-9a-fA-F:.]+$/.test(addr) && len <= 128;
      const o = addr.split(".");
      return o.length === 4 && o.every(x => /^\d{1,3}$/.test(x) && Number(x) <= 255) && len <= 32;
    };
    const isValidPortList = p =>
      /^\d{1,5}(-\d{1,5})?(\/\d{1,5}(-\d{1,5})?)*$/.test(p || "") &&
      String(p).split(/[\/-]/).every(x => Number(x) <= 65535);
    const customPayloadValid = (type, payload) => {
      if (type === "IP-CIDR" || type === "IP-CIDR6" || type === "SRC-IP-CIDR") return isValidCidr(payload);
      if (type === "DST-PORT" || type === "SRC-PORT" || type === "IN-PORT") return isValidPortList(payload);
      return true;
    };
    const CUSTOM_RULE_TYPES = new Set([
      "DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-KEYWORD", "DOMAIN-REGEX", "DOMAIN-WILDCARD",
      "GEOSITE", "GEOIP", "IP-CIDR", "IP-CIDR6", "IP-SUFFIX", "IP-ASN",
      "SRC-GEOIP", "SRC-IP-ASN", "SRC-IP-CIDR", "SRC-IP-SUFFIX",
      "DST-PORT", "SRC-PORT", "IN-PORT", "IN-TYPE", "IN-USER", "IN-NAME",
      "PROCESS-NAME", "PROCESS-NAME-REGEX", "PROCESS-PATH", "PROCESS-PATH-REGEX",
      "UID", "NETWORK", "DSCP", "RULE-SET", "AND", "OR", "NOT"
    ]);
    const customRules = (Array.isArray(CUSTOM_RULES) ? CUSTOM_RULES : [])
      .map(r => {
        // 规则类型大小写均可：统一转为大写后再校验和输出，保证无论内核是否区分大小写都能正确解析
        const s = String(r || "").trim();
        const i = s.indexOf(",");
        return i > 0 ? s.slice(0, i).trim().toUpperCase() + s.slice(i) : s;
      })
      .filter((r, i, arr) => r && arr.indexOf(r) === i)
      .filter(rule => {
        if (!rule) return false;
        const parts = rule.split(",").map(s => s.trim());
        const last = parts[parts.length - 1];
        const hasNoResolve = /^no-resolve$/i.test(last);
        const target = hasNoResolve ? parts[parts.length - 2] : last;
        let reason = "";
        if (parts.length < (hasNoResolve ? 4 : 3) || /^MATCH$/i.test(parts[0])) {
          reason = "格式不完整或不允许使用 MATCH";
        } else if (!CUSTOM_RULE_TYPES.has(parts[0])) {
          reason = `规则类型 "${parts[0]}" 不受支持`;
        } else if (!customPayloadValid(parts[0], parts[1])) {
          reason = `载荷 "${parts[1]}" 格式无效`;
        } else if (!target || !validTargets.has(target)) {
          reason = `目标 "${target}" 不存在`;
        } else if (/^RULE-SET$/i.test(parts[0]) && !Object.prototype.hasOwnProperty.call(ruleProviders, parts[1])) {
          reason = `规则集 "${parts[1]}" 未定义`;
        }
        if (reason) {
          if (typeof console !== "undefined" && typeof console.warn === "function") {
            console.warn(`[Mihomo Override] Skipping CUSTOM_RULES (${reason}): ${rule}`);
          }
          return false;
        }
        return true;
      });

    const adBlockRules = (ENABLE_CN_AD_RULE ? ["RULE-SET,AdsCN,广告过滤"] : [])
      .concat(["RULE-SET,Ads,广告过滤"]);

    const networkTestDomainSuffixes = [
      "browserleaks.com", "ip.sb", "ipleak.net",
      "ipinfo.io", "whoer.net", "fast.com", "speed.cloudflare.com"
    ];

    const aiMatches = ["RULE-SET,AI"];
    if (remoteAiMatch) aiMatches.push(remoteAiMatch);
    const quicBlockRules = BLOCK_QUIC
      ? ["RULE-SET,YouTube", "RULE-SET,Google", "RULE-SET,Netflix", "RULE-SET,TikTok"]
          .concat(aiMatches).map(match => `AND,((NETWORK,UDP),(DST-PORT,443),(${match})),REJECT`)
      : [];

    config["rules"] = []
      // 1. 局域网与保留网段直连
      .concat([
        "DOMAIN-SUFFIX,lan,DIRECT",
        "DOMAIN-SUFFIX,local,DIRECT",
        "DOMAIN-SUFFIX,localhost,DIRECT"
      ])
      .concat(privateCidrs.map(c => `IP-CIDR,${c},DIRECT,no-resolve`))

      // 2. 坚果云 / 远控 / 串流核心域名优先直连 + 用户广告放行白名单
      .concat(criticalDirectDomainSuffixes.map(d => `DOMAIN-SUFFIX,${d},DIRECT`))
      .concat(adWhitelistRules)

      // 2b. 用户自定义规则（含“放行到代理”的广告误杀修正）
      .concat(customRules)

      // 2c. BT / PT 下载客户端进程直连
      .concat(btRules)

      // 3. 中外双引擎广告过滤（置于进程直连前，规则模式与国内直连均可生效）
      .concat(adBlockRules)

      // 4. 双端（Windows / Android）国产软件进程强制直连 + 网易域名直连
      .concat(processRules)
      .concat(postAdDirectDomainSuffixes.map(d => `DOMAIN-SUFFIX,${d},DIRECT`))

      // 5. 网络检测
      .concat(networkTestDomainSuffixes.map(d => `DOMAIN-SUFFIX,${d},网络检测`))
      .concat(["RULE-SET,NetworkTest,网络检测"])

      // 6. 可选精准拦截海外 QUIC
      .concat(quicBlockRules)

      // 7. 内置及动态 AI 规则均优先于 Meta、X、Google、GitHub 等普通业务。
      .concat(aiMatches.map(match => match + ",AI"))
      .concat(["RULE-SET,X,X", "RULE-SET,Meta,Meta", "RULE-SET,Discord,Discord", "RULE-SET,Reddit,Reddit"])

      // 8. YouTube 优先分流
      .concat([
        "DOMAIN-SUFFIX,youtube.com,YouTube",
        "DOMAIN-SUFFIX,youtu.be,YouTube",
        "DOMAIN-SUFFIX,googlevideo.com,YouTube",
        "DOMAIN-SUFFIX,ytimg.com,YouTube",
        "RULE-SET,YouTube,YouTube"
      ])

      // 9. Google 及其他核心服务分流
      .concat([
        "DOMAIN-SUFFIX,google.com,Google",
        "DOMAIN-SUFFIX,googleapis.cn,Google",
        "DOMAIN-SUFFIX,gstatic.com,Google",
        "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,Google",
        "DOMAIN-SUFFIX,github.io,GitHub",

        "RULE-SET,Google,Google",
        "RULE-SET,GitHub,GitHub",
        "RULE-SET,Netflix,Netflix",
        "RULE-SET,Spotify,Spotify",
        "RULE-SET,Steam,Steam",
        "RULE-SET,Telegram,Telegram",
        "RULE-SET,TikTok,TikTok",
        "RULE-SET,Apple,Apple",
        "RULE-SET,Microsoft,Microsoft"
      ])

      // 10. 国内直连兜底
      .concat([
        "RULE-SET,Private,国内直连",
        "RULE-SET,PrivateIP,国内直连,no-resolve",
        "RULE-SET,CN,国内直连",
        CN_IP_RESOLVE ? "RULE-SET,CNIP,国内直连" : "RULE-SET,CNIP,国内直连,no-resolve"
      ])

      // 11. 海外纯 IP 应用补充规则
      .concat([
        "RULE-SET,TelegramIP,Telegram,no-resolve",
        "RULE-SET,GoogleIP,Google,no-resolve",
        "RULE-SET,NetflixIP,Netflix,no-resolve"
      ])

      // 12. 漏网之鱼
      .concat(["MATCH,一键代理"]);

    return config;
  } catch (err) {
    if (typeof console !== "undefined" && typeof console.error === "function") {
      console.error("[Mihomo Override] Script error, rolling back config:", err);
    }
    return rollbackConfig;
  }
}
