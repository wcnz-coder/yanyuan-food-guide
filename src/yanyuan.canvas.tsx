import { useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useState, useMemo, useCanvasState } from "cursor/canvas";
import {
  AnimatedNumber,
  AppleHeroStage,
  CornerThemeDock,
  RippleButton,
  SpotlightCard,
  type ThemeMode,
} from "./apple-motion";

type Dish = readonly [place: string, window: string, name: string, score: number, quote: string, detail: string, tags: readonly string[]];
const menu: readonly Dish[] = [
  ["燕南","", "擂椒饭",5,"豆角和卤肉双拼，擂椒多一点。","目前最爱。擂椒单放，怕辣可以请阿姨少放。掌中宝好吃但更辣；肥牛和小炒肉的配菜不太合胃口。",["可调辣","饭"]],
  ["燕南","", "干烧肉",1,"很火，但对我来说有点咸。","无功无过，不会再点。叠甲：可能是我的口味问题。",["偏咸","菜"]],
  ["燕南","", "芋泥饮品",3,"不太甜，喝起来温暖又厚实。","白色的，猜测没加紫薯。刚入口有点像香飘飘芋泥奶茶的香精味，多喝几口就还好。",["不太甜","饮品"]],
  ["燕南","", "迷迭香烤鸡腿",2,"皮太咸，肉又没什么味道。","卖相诱人，迷迭香味足，个头大、口感也不错。皮和肉一起吃也许能中和，但大概不会回购。",["偏咸","菜"]],
  ["农园","二楼", "小炒肉木桶饭",3,"扣两星，都扣在辣椒上。","辣椒多、厚、还很辣，既不好挑出来，也不好直接拌饭吃。更能吃辣的人可能反而喜欢。",["偏辣","饭"]],
  ["农园","一楼", "剁椒鱼头",1,"本剁椒鱼头爱好者：拉完了。","辣味基本没有，鱼肉没什么味道，还有一点腥。",["不太辣","菜"]],
  ["农园","一楼", "麻辣烫",3,"居然没汤，但冬天吃很温暖。","点的麻辣口，辣味不淡，发挥正常；肉的种类有点少。",["有辣味","菜"]],
  ["农园","二楼 · 木桶饭旁", "牛肉拌粉 / 牛肉粉",3,"二选一的话，我选牛肉拌粉。","拌粉的辣味更足，牛肉粉无功无过。别的口味还没吃过。",["有辣味","面粉"]],
  ["农园","", "轻食",3,"水煮加酱，寡淡得很合理。","本来也不是冲着重口味去吃轻食的，算是符合预期。",["清淡","菜"]],
  ["农园","", "东南亚风味芒果炒鸡",3,"芒果酸酸的，鸡甜甜的。","纯为了尝鲜，组合很神奇，味道无功无过。",["酸甜","菜"]],
  ["畅春园","", "土豆泥辣子鸡拌面",5,"吃到最后有点咸，但是我溺爱。","土豆泥很足，辣子鸡很香。第一次吃很辣，后来几次还好，辣度可能看当天的手。",["辣度浮动","偏咸","面粉"]],
  ["学一","", "襄阳牛肉面",4,"像老夫老妻稳稳过日子的安心感。","少一星是因为没什么辣味；隔壁涮羊肉的辣油很香，想吃辣可以加一点。",["可调辣","面粉"]],
  ["学一","牛肉面隔壁", "鸡杂面",4,"预制很正常，但是不要让我感受到啊。","就在襄阳牛肉面旁边。整体很好吃，扣一星是因为鸡杂略有预制感。",["面粉"]],
  ["学一","", "热干面",1,"吃到最后，只有麻酱味。","知道热干面本来就有麻酱，也可能只是我不爱这道菜；反正不会再点。",["麻酱","面粉"]],
  ["学五","", "滑蛋饭（鸡肉款）",3,"现做，挺香；但也没到满星。","具体菜名忘了。挺火的一款，卖相一般；别的口味还没试。",["饭"]],
  ["学五","面对门最右侧面食窗口", "木桶牛肉拌面",2,"太咸，还有股预制牛柳味。","木桶装，准确菜名记不清。牛肉的味道不喜欢。",["偏咸","面粉"]],
  ["学五","", "重庆小面",3,"不是惊艳款，但晚上九点多吃很香。","不太辣，味道挺好，是平时过日子会吃的那种面。",["不太辣","面粉"]],
  ["学五","", "紫薯山药饮",2,"长得像巫婆汤，甜到人都变糖了。","主要是紫薯味，山药重在参与。喜欢很甜的人可能会喜欢：美国甜度。",["很甜","饮品"]],
  ["家园","一楼 · 早餐", "五元红汤肉末面",1,"五块钱我就原谅了，但不回购。","红汤、有肉末，面本身没什么味道。",["清淡","面粉"]],
  ["家园","二楼", "重庆小面",3,"挺香，也不是很辣。","味道不错。没有给满星，因为我也不知道特别好吃的重庆小面是什么样。",["不太辣","面粉"]],
  ["家园","二楼 · 日韩窗口", "烤五花肉拌饭",3,"三星里明确会回购的一碗。","五花肉香，配泡菜和腌萝卜不腻，也管饱。扣分主要是我不太爱这两样小菜。",["会回购","饭"]],
  ["家园","二楼 · 日韩窗口", "土豆泥肉末拌饭",3,"还是喜欢土豆泥原本的味道。","土豆泥是橙色的，有韩式甜辣味。能吃，但会犹豫要不要再吃一次。",["甜辣","饭"]],
  ["家园","三楼", "香辣鸡腿饭",3,"巨大的手枪腿，皮脆、肉嫩、带蒜香。","便宜量大。扣分的是饭上甜甜的番茄味酱，不是鸡腿。",["性价比","饭"]],
  ["家园","三楼", "小炒肉饭",4,"香香，我爱。瑕不掩瑜。","有芹菜、略油，辣椒单吃也厚辣，但没农园木桶饭里那么抢戏。",["有芹菜","有辣味","饭"]],
  ["家园","三楼", "酸辣排骨面",3,"闻起来很酸，吃起来倒没那么酸。","肉很多，还有笋。挺好吃，但家园喜欢的太多，下次点不点得看心情。",["有笋","面粉"]],
  ["家园","三楼", "碗杂面",4,"好吃，还有点麻酱味。","没到建湖那家重庆小面店的碗杂面那么好吃，不过已经很可以了。",["麻酱","面粉"]],
  ["家园","四楼", "百香果鸡",4,"百香果味很足，配菜也好吃。","香，是喜欢的酸口。试吃时不用校园卡，外校朋友也能吃。",["酸香","菜"]],
  ["家园","四楼", "德式酸菜（名称待确认）",3,"酸酸的，还有腊肉培根味。","白菜吃起来有点生生的，但我喜欢这个味道；菜名记得不太确定。",["酸香","菜"]],
  ["小北奶站","", "二八酱奶茶",4,"伯牙绝弦加上芝麻糊的味道。","喜欢这一口芝麻香。",["芝麻香","饮品"]],
  ["学校咖啡厅","", "提拉米苏",1,"我最爱提拉米苏，但这块真的太甜了！","底子完全尝不出浸过酒的感觉。不回购，避雷。",["很甜","甜点"]],
  ["燕南咖啡厅","", "黑巧酸奶碗",4,"叫黑巧，吃起来却像牛奶巧克力。","虽然不是期待的黑巧味，但挺好吃，还有黄桃。酸奶碗系列已下架。",["已下架","甜点"]],
  ["燕南咖啡厅","", "抹茶酸奶碗",3,"抹茶酱很好吃！但我不爱它配芝麻酱。","两种酱搭在一起，吃到最后有点吃不下；也可能是个人口味问题。酸奶碗系列已下架。",["已下架","麻酱","甜点"]],
  ["艺园","", "烤鱼豆腐",4,"好吃，很嫩。","鱼豆腐的嫩是这串最讨喜的地方。",["烧烤","菜"]],
  ["艺园","", "金针菇粉丝",2,"还行，但金针菇没什么味。","整体没什么记忆点。",["清淡","菜"]],
  ["艺园","", "烤豆腐",3,"爱吃豆腐的人觉得好吃，我也觉得好吃。","我尝着没什么豆腐味，这倒正合我口味。",["烧烤","菜"]],
  ["艺园","", "烤五花肉",4,"我永远拥护五花肉。","师傅发挥有点不稳定，有时候会烤得很好吃。",["烧烤","菜"]],
  ["艺园","", "烤鸡翅",3,"正常的好吃，没什么特别的。","就是一串让人满意的烤鸡翅。",["烧烤","菜"]],
  ["艺园","", "烤肥肠",3,"有点膻味，但我爱吃肥肠。","对我来说这点膻味还能接受。",["烧烤","菜"]],
  ["艺园","", "烤鱼",3,"不是我熟悉的江苏那种烤鱼。","跟想象中不太一样，但挺好吃。",["菜"]],
  ["艺园","", "烤梅花肉",2,"无他，我只是不爱吃纯瘦肉的烧烤。","单品本身应该还可以，扣分是个人偏好。",["烧烤","菜"]],
  ["艺园","", "沙茶牛肉面",3,"有沙茶味，但不多。","不算惊艳。有权威人士也表示：这个沙茶面一般。",["面粉"]],
  ["艺园","", "山楂糖葫芦",2,"没裹糯米纸，糖有点黏，也难咬。","吃着不太新鲜，味道倒还好，可以解馋。",["甜点"]],
  ["小咖","", "中式卤肉帕尼尼",4,"我的早餐单品：汁水足，肉多，我超爱！","想吃咸口早餐时，会想到这份卤肉帕尼尼。",["早餐","面包"]],
  ["小咖","", "咸法酪抹茶",4,"我爱奶盖，我爱抹茶，所以溺爱。","抹茶和奶盖，两个加分项都占了。",["抹茶","饮品"]],
  ["餐车","", "东安仔鸡",3,"辣味足，肉也多，挺好吃。","听说家园三楼的更好吃，先扣两颗星留点空间。",["有辣味","菜"]],
  ["餐车","", "卤肉饭",3,"好吃，但辣味少了点。","我还是更喜欢燕南擂椒饭里的卤肉。",["饭"]],
  ["餐车","", "奥尔良汉堡",3,"我对奥尔良无感，倒喜欢这面包皮。","胜在快捷。面包皮是那种干巴巴、香香的感觉。",["快捷","面包"]],
  ["府园","", "酸菜肥肠面",4,"酸菜味很足，肥肠也很香。","好吃，我爱。",["酸香","面粉"]],
  ["府园","", "排骨米线",2,"没吃过，这两星只打给卖相。","看对面的人点了，细粉像龙须面，汤看着寡淡；对方也没有特别夸。没有尝过，不评价实际味道。",["仅观感","面粉"]],
  ["勺西","", "土耳其烤羊肉",5,"皮脆脆的，肉嫩嫩的，摆盘也像艺术品。","又香又好吃。唯一缺点是贵：三位数，不太适合一个人点。",["适合分食","偏贵","菜"]],
  ["勺西","", "炸土豆",4,"很脆，像狼牙土豆 Max 版。","个位数的快乐，我爱土豆。",["性价比","菜"]],
  ["勺西","", "炸猪排",4,"平时不太爱猪排，但这块没有预制味。","有猪肉本身的香味，外皮脆，里面瘦而不柴。",["菜"]],
  ["勺西","", "徐福烩饭",2,"暗红色，红枣和各种豆子的组合我不太爱。","红枣是那种银耳汤里的感觉；也可能做得很还原，只是我没吃惯。菜名记得不太确定。",["菜名待确认","饭"]],
  ["勺西","", "黑松露蟹肉饭",4,"米饭湿润、很香，价格也还好。","四星稍高，三星又稍低，先记四星。菜名大概是这个。",["菜名待确认","饭"]],
  ["勺西","", "手抓羊肉饭",3,"看着很威武，味道也不错。","但没有惊艳到这个价位，应该不会再点。",["偏贵","饭"]],
  ["佟园","", "辣皮子",2,"洋葱味让我想起初中食堂。","肉不多，还有股牛柳味；主要是洋葱扣的分。",["有洋葱","菜"]],
  ["佟园","", "湘味牛肉饭",4,"辣辣的，好吃，就是香草放得像配菜。","记不清是香菜还是芹菜，印象里更像香菜。菜名也记得不太确定。",["有辣味","菜名待确认","饭"]],
  ["老光华楼","Cotti Coffee", "南瓜燕麦奶",5,"像烤红薯和烤栗子混在一起，还有南瓜香。","很适合冬天，香香的、很温暖，点热的更好喝。",["热饮","饮品"]],
  ["29地下甜工社","", "开心果碱水面包",2,"碱水和开心果我都爱，但这个又干又没什么开心果味。","买的时候已经比较晚，不确定是不是新鲜度影响了口感。",["面包"]],
  ["29地下甜工社","", "芋泥可颂塔",3,"芋泥很厚，不太甜，好评。","",["不太甜","甜点"]],
  ["29地下甜工社","收银台旁小款", "榴莲千层",2,"有点酸，榴莲不多，奶油也不够香。","不确定是不是这次买的有问题。还是更喜欢建湖那款，下次想尝尝大的。",["甜点"]],
  ["29地下甜工社","", "肉肠法棍",3,"肠很多汁，挺好吃，是家里的味道。","",["面包"]],
  ["29地下甜工社","", "丹麦脏脏包",3,"正常的脏脏包味道，就是有点干巴。","中间加一点奶油夹心也许会更好。菜名记得不太确定。",["菜名待确认","面包"]],
  ["29地下甜工社","", "泡芙",3,"皮不太软，奶油有点甜，酥皮一直往身上掉。","尝起来不太像纯动物奶油；除此之外还挺好吃。",["甜点"]],
  ["农园","三楼","烧椒肥牛",4,"超好吃，我爱烧椒！辣辣的，有点藤椒味但不麻。","肥牛量还行。扣一星是因为要 70 元，不适合日常吃，而且里面有我不爱吃的豆腐。",["有辣味","偏贵","菜"]],
  ["农园","三楼","鸭血粉丝",3,"比农一贵五块，何意味？","味道还可以。粉丝比平常的粗，横截面还是方的，很神秘；鸭肝倒做得蛮好吃，一点不苦。",["面粉"]],
  ["家园","三楼","麻辣烫",3,"长得很辣，吃起来基本没辣味。","点的麻辣口，汤有点过鲜，整体还是好吃，品类也比农一丰富。味道更偏爱农一，也可能是雨夜给那碗加了分。",["不太辣","菜"]],
  ["3W","","照烧鸡排饭",3,"一个饭怎么敢卖我六十块的，太猖狂了。","吃着就是好吃的味道，没有特别惊艳；但挺适合拍照。",["偏贵","饭"]],
  ["全家","","照烧脆骨丸",4,"照烧酱很好吃，冬夜吃多加一星。","本来想打三星。我个人更喜欢有嚼劲的，这款太嫩、太好咬开了，但瑕不掩瑜。",["甜咸","小吃"]],
  ["全家","","韩式甜辣年糕串",3,"挺好吃，辣味不多也不影响。","外皮有点囊了，里面的年糕又不够韧，主要扣在口感。",["不太辣","小吃"]],
  ["29地下甜工社","","红油青柠千层",3,"单吃青柠冻和红柚冻，两层都很美味。","千层皮不够韧，所有层一起吃有点小时候植物奶油蛋糕的味道，吃到后面就还好；柚子味略淡。",["甜点"]],
  ["小北奶站","","草莓牛奶",4,"就是草莓加牛奶，很淳朴的一位。","我爱草莓，和纯牛奶放一起又不会很甜，印象分拉满，溺爱。",["不太甜","饮品"]],
  ["教师之家","","炙烤熔岩酸奶芝士蛋糕",5,"蚝豉啊……脆脆的焦糖壳不太甜，炙烤味却很足。","下面是酸奶味的酱，芝士主体口感也好；底部像木糠杯加豆乳蛋糕，还有一点苦苦的咖啡液。要 60 元，但这个味道让我能忽略价格。",["教师之家专场","不太甜","甜点"]],
  ["教师之家","台湾美食节","宝岛盐酥鸡",4,"脆脆的又不油，调味没盖住鸡肉本身的味道。","二十几元，在一众高价里算亲民。",["教师之家专场","小吃"]],
  ["教师之家","","小卤肉河粉",3,"河粉比较普通，但卤肉嫩，和别处不一样。","主要是瘦肉，总归还是好吃的。",["教师之家专场","面粉"]],
  ["教师之家","","大肠包小肠",2,"我还以为是肥肠，结果是糯米肠包香肠。","香肠像台式一口肠，也要二十几元。",["教师之家专场","小吃"]],
  ["教师之家","","台式卤肉饭",4,"比燕南的肥肉更多、更糯，整碗饭黏糊糊的，很温暖。","好吃，三十元左右，价格也还好。",["教师之家专场","饭"]],
  ["教师之家","","抹茶栗子蒙布朗",4,"抹茶的甜和苦刚刚好，配树莓酱尤其妙。","上面还有一点红豆。外层抹茶口感厚重，树莓酱轻盈，酸甜正好接住抹茶的苦。",["教师之家专场","抹茶","甜点"]],
  ["教师之家","","士林炸鸡排",3,"脆脆的，有一点像梅子的甜味。","好吃，但别的具体味道有点忘了，嘻嘻抱一丝。",["教师之家专场","小吃"]],
  ["艺园","二楼","脱骨辣子鸡",3,"正常的好吃辣子鸡味道，好在不用吐骨头。","皮不是脆的，但是感觉炸过，辣味还比较适中。",["有辣味","菜"]],
  ["艺园","二楼","麻辣牛肉方便面",3,"好吃的好吃的，在大量牛肉里找到了少量方便面。","牛肉很多，油泼香很足。但吃到后面感觉有点咸，而且总感觉将近七十有点贵。",["偏咸","偏贵","面粉"]],
  ["29地下甜工社","","奥利奥巧克力毛巾卷",4,"这种搭配有不好吃的可能性吗？","扣一颗星主要是因为感觉面皮不是很韧。",["甜点"]],
  ["艺园","二楼","剁椒炒蛋",4,"我爱剁椒！比某园一楼剁椒鱼头的辣度好多了。","很下饭，但也是吃到后面有点咸。",["有辣味","偏咸","菜"]],
  ["学一","","苹果糖",4,"好吃啊！上面的酸奶完全是点睛之笔。","一开始还以为是奶油，结果是酸奶，完美中和了甜味，苹果感觉也很曼妙。扣一颗星是因为今天吃感觉没有上次吃那么好吃了。",["酸甜","甜点"]],
  ["29地下","","麻糍",4,"感觉比 45 地下好吃，草莓品质也更好。","放了巧克力奶酪和百香果奶酪，加的是芒果和草莓。扣一颗星是因为开心果奶酪有点酸——虽然是酸奶天然的酸味，但我更想要开心果的坚果香。",["甜点"]],
  ["艺园","二楼","蛋炒饭",2,"挺一般的，味道很淡，火腿肠非常之少。","主要只有蛋。不过天才的我发现这个和剁椒炒蛋拌在一起会很美味，嘿嘿。",["清淡","饭"]],
  ["餐车","","香辣鸡腿饭加海带红烧肉",3,"鸡腿挺香但没有辣味，总感觉吃着像鸭腿（虽然不可能）。","红烧肉跟海带各玩各的，完全不搭边、感觉不是很配；不过那个鹌鹑蛋很好吃。",["不太辣","饭"]],
  ["家园","三楼","炒烤肉饭",3,"挺好吃的，很有烤肉味，但是太油了。","",["偏油","饭"]],
  ["艺园","一楼","黄焖排骨（辣）",5,"美而味之！辣度做得非常之好，完全刚刚好。","排骨很软烂，里面的土豆也很好吃，外皮感觉像是炸过，很香，总之非常之下饭。",["有辣味","菜"]],
  ["29地下甜工社","","岩烧芋泥（名称待确认）",2,"感觉很干巴，难吃。","不知道是不是因为买的是促销、需当日吃完的食品。名字里有「岩烧」和「芋泥」这两个关键词，具体叫啥忘了。",["菜名待确认","甜点"]],
  ["勺西","","乳酪蛋糕",4,"好吃的，当时还起到了一个抚慰人心的作用，多加一点分。","上面的蓝莓甜甜的，乳酪也香，底层的饼干底也香。",["甜点"]],
];
const dishes = menu.map(([place, window, name, score, quote, detail, tags], id) => ({ id, place, window, name, score, quote, detail, tags, unavailable:tags.includes("已下架") }));
const places = [...new Set(dishes.map(d => d.place))];
const tiers = [
  { id: "all", name: "全部", title: "完整榜单", desc: "按星级从高到低，保留每一条试吃记录", test: (_:number) => true },
  { id: "red", name: "红榜", title: "红榜 · 会惦记", desc: "四到五星", test: (s:number) => s >= 4 },
  { id: "mid", name: "中间档", title: "中间档 · 看口味", desc: "三星不是差评，有的还会回购", test: (s:number) => s === 3 },
  { id: "black", name: "黑榜", title: "黑榜 · 下次换一家", desc: "一到二星，按我的口味避雷", test: (s:number) => s <= 2 },
];
const quick = ["可调辣","不太辣","偏咸","很甜","面粉","饮品","烧烤","甜点","教师之家专场","已下架","仅观感"];
const pad = (n:number) => String(n).padStart(2,"0");
const locationOf = (d:typeof dishes[number]) => d.window ? d.place + " · " + d.window : d.place;
const kindOf = (tags:readonly string[]) =>
  tags.includes("饮品") ? "drink" :
  tags.includes("甜点") ? "dessert" :
  tags.includes("烧烤") ? "bbq" :
  tags.includes("面粉") ? "noodle" :
  tags.includes("面包") ? "bread" :
  tags.includes("小吃") ? "snack" :
  tags.includes("饭") ? "rice" : "dish";
const authorAvatar = "__YANYUAN_AUTHOR_AVATAR__";
const normalizeSearch = (value:string) => value.normalize("NFKC").toLowerCase();
const compactSearch = (value:string) => normalizeSearch(value).replace(/[^a-z0-9\u3400-\u9fff]+/g,"");
const queryTerms = (value:string) => normalizeSearch(value).split(/[^a-z0-9\u3400-\u9fff]+/).filter(Boolean);
const searchIndex = dishes.map(d=>({
  title:compactSearch(d.name), place:compactSearch(locationOf(d)), tags:d.tags.map(compactSearch),
  notes:[d.quote,d.detail].map(compactSearch),
}));
function oneEdit(a:string,b:string){
  if(Math.abs(a.length-b.length)>1) return false;
  if(a.length===b.length){
    let i=0;
    while(i<a.length&&a[i]===b[i]) i++;
    if(i===a.length) return true;
    return a.slice(i+1)===b.slice(i+1) ||
      (i+1<a.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  }
  const [short,long]=a.length<b.length?[a,b]:[b,a];
  let i=0;
  while(i<short.length&&short[i]===long[i]) i++;
  return short.slice(i)===long.slice(i+1);
}
function looseMatch(term:string,field:string){
  if(term.length<2||term.length>40) return 0;
  const gap=term.length===2?2:4;
  for(let start=field.indexOf(term[0]);start!==-1;start=field.indexOf(term[0],start+1)){
    let end=start;
    for(let i=1;i<term.length&&end!==-1;i++) end=field.indexOf(term[i],end+1);
    if(end!==-1&&end-start+1-term.length<=gap) return 2;
  }
  if(term.length<3) return 0;
  for(let start=0;start<=field.length-term.length+1;start++){
    for(let size=term.length-1;size<=term.length+1&&start+size<=field.length;size++){
      const part=field.slice(start,start+size);
      if((term[0]===part[0]||term[term.length-1]===part[part.length-1])&&oneEdit(term,part)) return 1;
    }
  }
  return 0;
}
function termScore(term:string,entry:typeof searchIndex[number]){
  const {title,place,tags,notes}=entry;
  if(title===term) return 120;
  if(title.startsWith(term)) return 96;
  if(title.includes(term)) return 84;
  if(place.includes(term)) return 72;
  if(tags.some(t=>t.includes(term))) return 60;
  const titleMatch=looseMatch(term,title);
  if(titleMatch) return 40+titleMatch*4;
  if(notes.some(n=>n.includes(term))) return 35;
  const placeMatch=looseMatch(term,place);
  return placeMatch?20+placeMatch*4:0;
}
const glyphs={
  save:<path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v16l-7-4.4L5 21V5a1.5 1.5 0 0 1 1.5-1.5Z"/>,
  star:<path d="m12 2.8 3.1 6 6.6 1-4.8 4.7 1.1 6.6-6-3.1-6 3.1 1.1-6.6-4.8-4.7 6.6-1Z"/>,
  book:<><path d="M12 6C9 3.7 5 3.7 2 4.5v14C5 17.7 9 17.7 12 20c3-2.3 7-2.3 10-1.5v-14C19 3.7 15 3.7 12 6Z"/><path d="M12 6v14"/></>,
  search:<><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></>,
  random:<g transform="rotate(-12 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.2 8.2h.01M12 12h.01M15.8 15.8h.01M15.8 8.2h.01M8.2 15.8h.01" strokeWidth="2.8"/></g>,
  close:<path d="m6.5 6.5 11 11m0-11-11 11"/>,
  arrow:<path d="M4 12h16m-6.5-6.5L20 12l-6.5 6.5"/>,
  next:<path d="m9 5 7 7-7 7"/>,
  prev:<path d="m15 5-7 7 7 7"/>,
  down:<path d="m5 9 7 7 7-7"/>,
  up:<path d="M12 20V4m-7 7 7-7 7 7"/>,
  place:<><path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></>,
  paw:<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.3" ry="3.2" transform="rotate(-22 4 10)"/><ellipse cx="9.2" cy="5.6" rx="2.35" ry="3.4"/><ellipse cx="15.4" cy="5.7" rx="2.35" ry="3.4"/><ellipse cx="20.5" cy="10.5" rx="2.3" ry="3.2" transform="rotate(22 20 10.5)"/><path d="M7 14Q12 6 17 14C22 19 18 23 14 21Q12 20 10 21C5 23 2 18.8 7 14Z"/></g>
};
function Icon({name}:{name:keyof typeof glyphs}){
  return <svg className={'ys-icon ic-'+name} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name]}</svg>;
}
function Score({score}:{score:number}) {
  return <span className="ys-score" aria-label={score+" 星"}>{[1,2,3,4,5].map(n => <svg key={n} className={"ys-star "+(n<=score?"is-on":"is-off")} viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 2.6c.7 0 1.3.4 1.6 1l2 4.1c.2.4.6.7 1 .8l4.5.7c1.4.2 2 2 .9 3l-3.2 3.2c-.3.3-.5.8-.4 1.2l.8 4.5c.2 1.4-1.3 2.5-2.5 1.8l-4-2.1a1.8 1.8 0 0 0-1.6 0l-4 2.1c-1.3.7-2.8-.4-2.5-1.8l.8-4.5c.1-.4-.1-.9-.4-1.2L1.9 12.2c-1-1-.5-2.8 1-3l4.5-.7c.4-.1.8-.4 1-.8l2-4.1c.3-.6.9-1 1.6-1Z"/></svg>)}</span>;
}
const ratingLabel:Record<string,string> = {red:"4–5 星", mid:"3 星", black:"1–2 星"};
const fiveStarDishes = dishes.filter(d=>d.score===5);
const recommended = dishes.filter(d=>d.score>=4&&!d.unavailable);

function turnPage(direction:number){
  const row=document.getElementById("ys-highlights");
  if(!row || row.children.length<2) return;
  const stride=row.children[1].getBoundingClientRect().left-row.children[0].getBoundingClientRect().left;
  const end=row.scrollWidth-row.clientWidth;
  const step=Math.max(1,Math.floor((row.clientWidth+parseFloat(getComputedStyle(row).columnGap))/stride));
  const next=direction>0 && row.scrollLeft>=end-2 ? 0 :
    direction<0 && row.scrollLeft<=2 ? end :
    row.scrollLeft+direction*stride*step;
  row.scrollTo({left:next});
}

function readInitialTheme(): ThemeMode {
  try {
    const param = new URLSearchParams(window.location.search).get("theme");
    if (param === "cartoon" || param === "apple") return param;
    const stored = window.localStorage.getItem("yanyuan-theme-v1");
    if (stored === "cartoon" || stored === "apple") return stored;
  } catch {}
  return "apple";
}

function spotlightForTier(score:number){
  if(score>=4) return "rgba(255, 59, 48, 0.085)";
  if(score===3) return "rgba(245, 158, 11, 0.09)";
  return "rgba(110, 110, 115, 0.09)";
}

function Specials({showDish,isApple}:{showDish:(d:typeof dishes[number])=>void;isApple:boolean}){
  return <section className="ys-feature" id="ys-feature" aria-labelledby="ys-best-title">
    <header className="ys-heading">
      <h2 id="ys-best-title"><i aria-hidden="true"/>五星精选</h2>
      <div className="ys-turns" data-live="">
        <button type="button" aria-label="上一组精选" aria-controls="ys-highlights" onClick={()=>turnPage(-1)}><Icon name="prev"/></button>
        <button type="button" aria-label="下一组精选" aria-controls="ys-highlights" onClick={()=>turnPage(1)}><Icon name="next"/></button>
      </div>
    </header>
    <div className="ys-specials" id="ys-highlights">{fiveStarDishes.map((d,i)=>
      <SpotlightCard as="button" type="button" apple={isApple} spotlightColor="rgba(0, 113, 227, 0.1)" className="ys-special" key={d.id} onClick={()=>showDish(d)}>
        <span className="ys-recipe">
          <span className="ys-special-meta">
            <span className="ys-where"><Icon name="place"/>{locationOf(d)}</span>
            <Score score={d.score}/>
          </span>
          <strong>{d.name}</strong>
          <small>{i===0?"豆角＋卤肉双拼，擂椒可以多加。":i===1?"土豆泥给得足，辣子鸡够香。":d.quote}</small>
        </span>
        <Icon name="arrow"/>
      </SpotlightCard>)}
    </div>
  </section>;
}

const heroFeatureItems = fiveStarDishes.map((d,i)=>({
  id: d.id,
  name: d.name,
  location: locationOf(d),
  quote: i===0?"豆角＋卤肉双拼，擂椒可以多加。":i===1?"土豆泥给得足，辣子鸡够香。":d.quote,
  score: d.score,
}));
const redTotal = dishes.filter(d=>d.score>=4).length;

export default function YanyuanFoodGuide(){
  const [themeMode,setThemeMode] = useState<ThemeMode>(readInitialTheme);
  const isApple = themeMode === "apple";
  useEffect(()=>{
    try {
      document.documentElement.dataset.theme = themeMode;
      window.localStorage.setItem("yanyuan-theme-v1", themeMode);
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", themeMode === "apple" ? "dark" : "light");
    } catch {}
  },[themeMode]);
  const [tier,setTier] = useState("all");
  const [place,setPlace] = useState("");
  const [query,setQuery] = useState("");
  const [tag,setTag] = useState("");
  const [savedOnly,setSavedOnly] = useState(false);
  const [saved,setSaved] = useCanvasState<number[]>("yanyuan-saved-v1",[]);
  const [pickId,setPickId] = useState<number|null>(null);
  const filtered = useMemo(() => {
    const ts = (tiers.find(t=>t.id===tier) || tiers[0]).test;
    const terms=queryTerms(query);
    return dishes.filter(d=>ts(d.score)&&(!place||d.place===place)&&(!tag||d.tags.includes(tag))&&(!savedOnly||saved.includes(d.id)))
      .map(d=>{
        const hits=terms.map(t=>termScore(t,searchIndex[d.id]));
        return {dish:d,relevance:hits.every(Boolean)?hits.reduce((sum,n)=>sum+n,0):-1};
      }).filter(r=>r.relevance>=0)
      .sort((a,b)=>b.relevance-a.relevance||b.dish.score-a.dish.score).map(r=>r.dish);
  },[tier,place,query,tag,savedOnly,saved]);
  const picks = filtered.filter(d=>d.score>=4&&!d.unavailable);
  const pick = picks.find(d=>d.id===pickId);
  const isFiltered = tier!=="all" || !!place || !!query || !!tag || savedOnly;
  function setTab(id:string){setTier(id);setPickId(null)}
  function reset(){setTab("all");setPlace("");setQuery("");setTag("");setSavedOnly(false)}
  function jump(){
    document.getElementById("yanyuan-menu")?.scrollIntoView({block:"start"});
  }
  function showDish(d:typeof dishes[number]){
    reset(); setPlace(d.place); setQuery(d.name); jump();
  }
  function showDishById(id:number){
    const found = dishes.find(d=>d.id===id);
    if(found) showDish(found);
  }
  function roll(pool=picks){
    const options=pool.length>1 ? pool.filter(d=>d.id!==pickId) : pool;
    if(options.length) setPickId(options[Math.floor(Math.random()*options.length)].id);
  }
  function openTier(id:string){
    reset(); setTab(id); jump();
  }
  return <MotionConfig reducedMotion="user"><main className="ys" data-theme={themeMode}>
    <div className="ys-shell" id="guide-top">
      <header className="ys-mast">
        <nav className="ys-mainlinks" aria-label="手记导航">
          <a href="#ys-feature"><Icon name="star"/>五星精选</a>
          <a href="#yanyuan-menu"><Icon name="book"/>试吃全榜</a>
        </nav>
        <div className="ys-top">
          <img className="ys-avatar" src={authorAvatar} alt="作者头像" width={42} height={42}/>
          <strong className="ys-byline">个人试吃手记</strong>
          <Icon name="paw"/>
        </div>
        <div className="ys-shortcuts" data-live="">
          <button type="button" className="ys-find" aria-label="去搜索" onClick={()=>{
            document.getElementById('dish-search')?.focus({preventScroll:true});jump();
          }}><Icon name="search"/></button>
          <RippleButton type="button" apple={isApple} className="ys-saved" aria-label={"我的收藏 "+saved.length} onClick={()=>{reset();setSavedOnly(true);jump()}}>
            <Icon name="save"/><span>我的收藏</span>{saved.length>0&&<b>{saved.length}</b>}
          </RippleButton>
        </div>
      </header>
      <section className="ys-hero" aria-labelledby="ys-title">
        <div className="ys-copy">
          {isApple && <div className="ys-apple-kicker"><span>个人试吃档案 · 燕园食鉴</span></div>}
          <h1 id="ys-title"><span>燕园美食</span><em>红黑榜</em></h1>
          <p className="ys-deck"><span>从「我溺爱」到「拉完了」。</span>哪些值得专门跑一趟，哪些再火也不回购？</p>
          <div className="ys-hero-actions">
            <a href="#yanyuan-menu" className="ys-cta">打开榜单 <Icon name="arrow"/></a>
            <RippleButton type="button" apple={isApple} className="ys-lucky" data-live="" onClick={()=>{reset();roll(recommended);jump()}}><Icon name="random"/>随机吃什么</RippleButton>
          </div>
        </div>
        <div className="ys-figure" role={isApple ? undefined : "img"} aria-label={isApple ? undefined : "戴圣诞帽的黑猫捧着一大碗面，身后是燕园的湖和塔"}>
          {isApple && <AppleHeroStage total={dishes.length} redCount={redTotal} fiveStarItems={heroFeatureItems} onSelectDish={showDishById}/>}
        </div>
      </section>
      <nav className="ys-strip" aria-label="榜单速览">
        {tiers.map(t => {
          const count = dishes.filter(d=>t.test(d.score)).length;
          return <RippleButton type="button" apple={isApple} key={t.id} onClick={()=>openTier(t.id)}>
            <i aria-hidden="true"/><span>{t.id==="all"?"全部记录":t.name}</span>
            <b><AnimatedNumber value={count} padDigits={2} active={isApple}/></b>
          </RippleButton>;
        })}
      </nav>
      <Specials showDish={showDish} isApple={isApple}/>
      <section className="ys-list" id="yanyuan-menu" aria-labelledby="ys-list">
        <header className="ys-heading">
          <h2 id="ys-list"><i aria-hidden="true"/>试吃全榜</h2>
          <RippleButton type="button" apple={isApple} className="ys-random" data-live="" onClick={()=>roll()} disabled={!picks.length}
            title="从当前结果的四、五星菜里抽，已下架的不参与"><Icon name="random"/>红榜随机点</RippleButton>
        </header>
        <AnimatePresence mode="wait">
          {pick&&<motion.div
            className="ys-pick"
            key={pick.id}
            role="status"
            initial={isApple ? {opacity:0,y:10,scale:0.985} : false}
            animate={{opacity:1,y:0,scale:1}}
            exit={isApple ? {opacity:0,y:-6,scale:0.985} : undefined}
            transition={{type:"spring",stiffness:420,damping:32}}
          >
            <div>
              <small>今天吃这个！ · {locationOf(pick)} · {pick.score} 星</small>
              <strong>{pick.name}</strong><p>{pick.quote}</p>
            </div>
            <RippleButton type="button" apple={isApple} className="ys-open" onClick={()=>showDish(pick)}>看点评 <Icon name="arrow"/></RippleButton>
            <button type="button" className="ys-dismiss" aria-label="关闭随机推荐" onClick={()=>setPickId(null)}><Icon name="close"/></button>
          </motion.div>}
        </AnimatePresence>
        <div className="ys-filters">
          <div className="ys-controls">
            <label className="ys-search"><Icon name="search"/><input id="dish-search" type="search" aria-label="搜索菜名或口味" placeholder="搜菜名、食堂或口味" value={query} onChange={e=>{setQuery(e.target.value);setPickId(null)}}/></label>
            <label className="ys-location"><Icon name="place"/><select className="ys-select" aria-label="用餐地点" value={place} onChange={e=>{setPlace(e.target.value);setPickId(null)}}>
              <option value="">全部地点</option>{places.map(p=><option key={p}>{p}</option>)}
            </select><Icon name="down"/></label>
            <RippleButton type="button" apple={isApple} className="ys-fav" aria-pressed={savedOnly} onClick={()=>{setSavedOnly(!savedOnly);setPickId(null)}}><Icon name="save"/>收藏 {saved.length}</RippleButton>
          </div>
          <div className="ys-tabs" aria-label="评分档位" role="group">{tiers.map(t=>{
            const active = tier===t.id;
            return <RippleButton type="button" apple={isApple} key={t.id} aria-pressed={active} onClick={()=>setTab(t.id)}
              aria-label={t.id==="all"?t.name:t.name+" · "+ratingLabel[t.id]}>
              {isApple ? <>
                {active && <motion.span layoutId="ys-apple-tier-pill" className="ys-tab-pill" transition={{type:"spring",stiffness:460,damping:34}} aria-hidden="true"/>}
                <span className="ys-tab-text">{t.name}{ratingLabel[t.id]&&<em> · {ratingLabel[t.id]}</em>}</span>
              </> : <>{t.name}{ratingLabel[t.id]&&<span>{ratingLabel[t.id]}</span>}</>}
            </RippleButton>;
          })}
          </div>
          <div className="ys-tags" aria-label="快捷口味筛选" role="group">{quick.map(q=>
            <RippleButton type="button" apple={isApple} key={q} aria-pressed={tag===q} onClick={()=>{setTag(tag===q?"":q);setPickId(null)}}>{q}</RippleButton>)}
          </div>
        </div>
        <div className="ys-result">
          <div className="ys-count" role="status"><b><AnimatedNumber value={filtered.length} active={isApple}/></b> 条记录 · {query.trim()?"按相关度排序":"按星级从高到低"}</div>
          {isFiltered&&<button type="button" className="ys-reset" onClick={reset}><Icon name="close"/>清空筛选</button>}
        </div>
        {filtered.length ? <div className="ys-grid">{filtered.map(d=><SpotlightCard as="article" apple={isApple} spotlightColor={spotlightForTier(d.score)} className="ys-card" key={d.id} data-tier={d.score>=4?"red":d.score===3?"mid":"black"} data-kind={kindOf(d.tags)}>
          <div className="ys-cardtop"><i aria-hidden="true"/><span className="ys-local">{locationOf(d)}</span><button type="button" className="ys-book" aria-label={(saved.includes(d.id)?"取消收藏 ":"收藏 ")+d.name} aria-pressed={saved.includes(d.id)} onClick={()=>setSaved(prev=>prev.includes(d.id)?prev.filter(x=>x!==d.id):[...prev,d.id])}><Icon name="save"/></button></div>
          <h3>{d.name}</h3><Score score={d.score}/><p className="ys-quote">{d.quote}</p>{d.detail&&<p className="ys-detail">{d.detail}</p>}
          <div className="ys-cardtags">{d.tags.map(q=><span className={q==="已下架"||q==="仅观感"?"ys-unavailable":undefined} key={q}>{q}</span>)}</div>
        </SpotlightCard>)}</div> : <div className="ys-empty">{savedOnly&&!saved.length?"还没收藏。点一道菜右上角的书签，就能把它留在这里。":"这组筛选没有匹配，换个关键词或放宽条件。"} <button type="button" onClick={reset}>回到全榜</button></div>}
      </section>

      <footer className="ys-footer"><Icon name="paw"/><span>个人试吃手记</span></footer>
      <a className="ys-back" aria-label="返回顶部" href="#guide-top"><Icon name="up"/></a>
      <CornerThemeDock themeMode={themeMode} onChange={setThemeMode}/>
    </div>
  </main></MotionConfig>;
}
