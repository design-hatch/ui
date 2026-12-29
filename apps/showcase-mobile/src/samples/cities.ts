import type { City } from "../layouts/cities";

/** 按拼音排好，一行一个首字母。E 和 F 照抄设计稿，其余的设计稿没画 */
export const CITIES: readonly City[] = [
  "安康 ankang，安庆 anqing，鞍山 anshan，安阳 anyang",
  "保定 baoding，包头 baotou，北海 beihai，北京 beijing",
  "长春 changchun，长沙 changsha，常州 changzhou，成都 chengdu，重庆 chongqing",
  "大理 dali，大连 dalian，德阳 deyang，东莞 dongguan",
  "鄂尔多斯 eerduosi，恩施 enshi，鄂州 ezhou",
  "防城港 fangchenggang，佛山 foshan，抚顺 fushun，阜新 fuxin，阜阳 fuyang，福州 fuzhou",
  "赣州 ganzhou，广州 guangzhou，桂林 guilin，贵阳 guiyang",
  "哈尔滨 haerbin，海口 haikou，杭州 hangzhou，合肥 hefei，黄山 huangshan",
  "嘉兴 jiaxing，吉林 jilin，济南 jinan，金华 jinhua",
  "开封 kaifeng，昆明 kunming",
  "兰州 lanzhou，拉萨 lasa，丽江 lijiang，洛阳 luoyang",
  "马鞍山 maanshan，茂名 maoming，绵阳 mianyang",
  "南昌 nanchang，南京 nanjing，南宁 nanning，宁波 ningbo",
  "攀枝花 panzhihua，平顶山 pingdingshan，莆田 putian",
  "青岛 qingdao，秦皇岛 qinhuangdao，泉州 quanzhou",
  "日喀则 rikaze，日照 rizhao",
  "三亚 sanya，上海 shanghai，沈阳 shenyang，深圳 shenzhen，苏州 suzhou",
  "太原 taiyuan，唐山 tangshan，天津 tianjin",
  "潍坊 weifang，温州 wenzhou，武汉 wuhan，乌鲁木齐 wulumuqi，无锡 wuxi",
  "厦门 xiamen，西安 xian，西宁 xining，徐州 xuzhou",
  "扬州 yangzhou，烟台 yantai，宜昌 yichang，银川 yinchuan",
  "张家界 zhangjiajie，湛江 zhanjiang，郑州 zhengzhou，珠海 zhuhai，遵义 zunyi",
].flatMap((line) =>
  line.split("，").map((text) => {
    const [name = "", pinyin = ""] = text.split(" ");
    return { name, pinyin };
  }),
);
