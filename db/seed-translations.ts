// 正式种子条目的英文 / 繁体中文标题与摘要。
// key 必须与 db/seed-content.ts 中每个条目的中文 title 逐字一致；用户投稿不翻译，因此无需在此登记。
export const ITEM_TRANSLATIONS: Record<
  string,
  {
    titleEn: string;
    titleZhTw: string;
    summaryEn: string;
    summaryZhTw: string;
  }
> = {
  搪瓷缸: {
    titleEn: "Enamel Mug",
    titleZhTw: "琺瑯杯",
    summaryEn:
      "A white enamel mug with red lettering and a blue rim, used for drinking water and brewing tea; the dark iron showing through the chipped enamel is what people remember most.",
    summaryZhTw:
      "白底紅字、杯口一圈藍邊的琺瑯杯，喝水泡茶都靠它，掉瓷後露出的黑鐵皮最讓人記得。",
  },
  蝴蝶牌缝纫机: {
    titleEn: "Butterfly Sewing Machine",
    titleZhTw: "蝴蝶牌縫紉機",
    summaryEn:
      "A treadle sewing machine with a black body and gold filigree, used for mending clothes, altering trousers and making quilt covers; it was once a major household purchase.",
    summaryZhTw:
      "黑色機身配金色花紋的腳踏縫紉機，縫衣改褲、做被面都靠它，曾是家庭裡的大件。",
  },
  老式台扇: {
    titleEn: "Old Desk Fan",
    titleZhTw: "老式桌扇",
    summaryEn:
      "A metal-caged desk fan with three speed buttons and an oscillating head that creaked all summer; for many families it was the first cooling appliance.",
    summaryZhTw:
      "金屬網罩、三段按鍵、會搖頭的桌扇，夏天咯吱作響，是很多家庭的第一件消暑電器。",
  },
  军绿色帆布书包: {
    titleEn: "Army-Green Canvas Satchel",
    titleZhTw: "軍綠色帆布書包",
    summaryEn:
      "An army-green canvas bag with two straps and a five-pointed star or slogan on the flap; it carried textbooks and lunch alike.",
    summaryZhTw:
      "軍綠色帆布配兩條背帶，蓋子上印著五角星或標語，裝過課本也裝過便當。",
  },
  弹珠: {
    titleEn: "Marbles",
    titleZhTw: "彈珠",
    summaryEn:
      "Glass marbles with colored swirls inside, flicked across the ground; the ones you won were carefully tucked into a tin box.",
    summaryZhTw:
      "玻璃球裡裹著彩色花紋，在地上彈來彈去，贏來的那顆會被小心收進鐵盒。",
  },
  拍洋画: {
    titleEn: "Character Cards",
    titleZhTw: "拍洋畫",
    summaryEn:
      "Small picture cards of Journey to the West and Transformers characters; flip one over and it was yours, and kids kept slapping until their palms were red.",
    summaryZhTw:
      "印著《西遊記》《變形金剛》人物的小畫片，拍翻一張贏一張，手掌拍得通紅也停不下來。",
  },
  小霸王学习机: {
    titleEn: "Subor Learning Machine",
    titleZhTw: "小霸王學習機",
    summaryEn:
      "Hook it to the TV and slot in a yellow cartridge: nominally a study machine, but mostly used for games — the console that introduced many kids to gaming.",
    summaryZhTw:
      "接電視、插黃卡，名義上是學習機，實際上多半用來打電動，是很多人的遊戲啟蒙。",
  },
  跳皮筋: {
    titleEn: "Chinese Jump Rope",
    titleZhTw: "跳橡皮筋",
    summaryEn:
      "A length of elastic stretched between two people while the rest jumped and chanted, the rope rising from ankle height to overhead.",
    summaryZhTw:
      "一根幾公尺長的橡皮筋，兩個人撐著，其他人邊跳邊唱，從腳踝一直升到頭頂。",
  },
  老冰棍: {
    titleEn: "Old-Fashioned Ice Pop",
    titleZhTw: "老冰棒",
    summaryEn:
      "A popsicle of frozen sugar water in thin paper or on a wooden stick, sold from a foam box on the back of a bicycle — that was the whole summer.",
    summaryZhTw:
      "糖水凍成的冰棒，裹著薄紙或插著木棍，腳踏車後座的保麗龍箱裡裝著整個夏天。",
  },
  麦乳精: {
    titleEn: "Malted Milk",
    titleZhTw: "麥乳精",
    summaryEn:
      "A tinned malted drink powder with the aroma of malt and milk; stir it into hot water and you had a sweet cup of 'nutrition.'",
    summaryZhTw:
      "鐵罐裝的沖泡飲品，麥芽和奶粉的香氣，熱水一沖就是一杯香甜的「營養品」。",
  },
  辣条: {
    titleEn: "Spicy Gluten Strips",
    titleZhTw: "辣條",
    summaryEn:
      "A dime-a-pack spicy wheat gluten snack, glossy with chili oil and salty-hot; the cheapest joy on the walk home from school.",
    summaryZhTw:
      "一毛錢一包的辣味麵筋，紅油發亮、鹹辣上頭，是放學路上最便宜的快樂。",
  },
  西游记动画: {
    titleEn: "Journey to the West (Cartoon)",
    titleZhTw: "西遊記動畫",
    summaryEn:
      "The moment the Monkey King theme played, you knew summer vacation had begun; the staff and the somersault cloud shaped a first taste of myth.",
    summaryZhTw:
      "「猴哥猴哥」的旋律一響，就知道暑假開始了，金箍棒和筋斗雲裝下了最早的神話想像。",
  },
  黑猫警长: {
    titleEn: "Black Cat Detective",
    titleZhTw: "黑貓警長",
    summaryEn:
      "Only five episodes, yet remembered for years: Black Cat Detective and his white-cat officers solve cases, and the theme song brings childhood right back.",
    summaryZhTw:
      "只有五集卻讓人記很多年，黑貓警長帶著白貓警士辦案，主題曲一響就回到童年。",
  },
  电视广告: {
    titleEn: "TV Commercials",
    titleZhTw: "電視廣告",
    summaryEn:
      "Those few dozen seconds between programs: slogans and jingles replayed so often that they slipped into everyday speech.",
    summaryZhTw:
      "節目之間短短幾十秒的廣告，口號和廣告歌反覆播放，最後變成了日常語言。",
  },
  小喇叭广播: {
    titleEn: "Little Trumpet Radio",
    titleZhTw: "小喇叭廣播",
    summaryEn:
      "'Little Trumpet is on the air' — a children's program from Central People's Broadcasting, whose stories and songs accompanied several generations.",
    summaryZhTw:
      "「小喇叭開始廣播啦」，中央人民廣播電台的兒童節目，用故事和兒歌陪伴了幾代人。",
  },
  铝饭盒: {
    titleEn: "Aluminum Lunch Box",
    titleZhTw: "鋁便當盒",
    summaryEn:
      "A rectangular aluminum box with a clasp and handle, carried to work and school; its lid was often scratched with a name or workshop number, and cold food was warmed with hot water.",
    summaryZhTw:
      "長方形鋁便當盒配卡扣提梁，上班上學都拎著，盒蓋上常刻著姓名或車間編號，飯菜涼了就用熱水燙一燙。",
  },
  暖水瓶: {
    titleEn: "Thermos Flask",
    titleZhTw: "熱水瓶",
    summaryEn:
      "A thermos with a bamboo or tin shell and a red peony pattern, filled with boiled water each morning to keep warm all day; when the inner glass broke, you replaced just the liner.",
    summaryZhTw:
      "竹殼或鐵皮殼的熱水瓶，紅色牡丹圖案，早上灌滿開水，能暖一整天，瓶膽碎了還能單換內膽。",
  },
  虎头手电筒: {
    titleEn: "Tiger Head Flashlight",
    titleZhTw: "虎頭手電筒",
    summaryEn:
      "A metal-cylinder Tiger Head torch that took two D batteries, used to light the way and find things at night; twist the head to focus the beam.",
    summaryZhTw:
      "金屬圓筒的虎頭牌手電筒，裝兩顆大號電池，夜裡照路、找東西都靠它，轉動燈頭還能調聚光。",
  },
  煤油灯: {
    titleEn: "Kerosene Lamp",
    titleZhTw: "煤油燈",
    summaryEn:
      "A glass chimney on a tin base, the wick adjusted with a knob; on blackout nights it lit a whole table, and when the glass sooted up you wiped it with newspaper.",
    summaryZhTw:
      "玻璃燈罩配鐵皮燈座，轉動旋鈕調燈芯，停電的夜裡靠它照亮一桌人，燈罩燻黑了就用報紙擦。",
  },
  算盘: {
    titleEn: "Abacus",
    titleZhTw: "算盤",
    summaryEn:
      "Wooden beads on a wooden frame, two above and five below; accountants, shops and schools all reckoned with it, and the beads were polished smooth by fingers.",
    summaryZhTw:
      "木框串著算珠，上二下五，帳房、商店和學校都曾靠它來算帳，珠子被手指磨得溫潤發亮。",
  },
  二八自行车: {
    titleEn: "28-Inch Bicycle",
    titleZhTw: "二八自行車",
    summaryEn:
      "A 28-inch Forever, Flying Pigeon or Phoenix bicycle with a crossbar: kids rode on the bar, grain and passengers on the rear rack, and one ring of the bell echoed down the lane.",
    summaryZhTw:
      "永久、飛鴿、鳳凰的二十八吋大車，橫梁上坐孩子，後座載糧載人，車鈴一按整條巷子都聽見。",
  },
  搪瓷脸盆: {
    titleEn: "Enamel Washbasin",
    titleZhTw: "琺瑯臉盆",
    summaryEn:
      "A white basin with red flowers or a double-happiness motif, used for washing face and clothes; chips revealed black iron, and the blue rim chipped first.",
    summaryZhTw:
      "白底紅花或雙喜字的琺瑯盆，洗臉洗衣服都用它，盆底磕掉瓷會露出黑鐵，盆沿的藍邊最容易磕掉。",
  },
  搓衣板: {
    titleEn: "Washboard",
    titleZhTw: "洗衣板",
    summaryEn:
      "A wooden or plastic washboard ridged with horizontal lines; doing laundry meant scrubbing soap and muscle into the fabric until the board bleached pale.",
    summaryZhTw:
      "木製或塑膠的洗衣板，一道道橫稜，洗衣服時把肥皂沫和力氣都搓進布紋裡，板面被水泡得發白。",
  },
  座钟: {
    titleEn: "Mantel Clock",
    titleZhTw: "座鐘",
    summaryEn:
      "A mechanical clock in a wooden case that chimed on the hour, its pendulum swinging side to side; the most accurate time in the house, with the winding key always hanging nearby.",
    summaryZhTw:
      "木殼裡的機械座鐘，整點「噹」一聲，鐘擺左右晃，是家裡最準的時間，上弦的鑰匙總掛在鐘旁。",
  },
  拨盘电话: {
    titleEn: "Rotary Phone",
    titleZhTw: "轉盤電話",
    summaryEn:
      "A black rotary phone: finger in the hole, turn the dial and let it ratchet back; operators and numbers depended on it, and the handset cord was always tangled.",
    summaryZhTw:
      "黑色轉盤電話，手指插進圓孔轉一圈，「嗒嗒」回彈，接線生和號碼都靠它，聽筒線總是捲成一團。",
  },
  蒲扇: {
    titleEn: "Palm-Leaf Fan",
    titleZhTw: "蒲扇",
    summaryEn:
      "A broad brown palm-leaf fan with a short handle; a summer wave brought air smelling of grass and sweat, and the handle was often wrapped in an old cloth strip.",
    summaryZhTw:
      "棕黃色的蒲扇，扇面寬、扇柄短，夏天搧一搧，風裡帶著草葉和汗味，扇柄上常纏著一圈舊布條。",
  },
  铁皮饼干盒: {
    titleEn: "Tin Biscuit Box",
    titleZhTw: "鐵皮餅乾盒",
    summaryEn:
      "A tin box printed with flowers, birds or foreign landscapes; once the biscuits were gone it held sewing kits, receipts and odds and ends, its lid pattern worn pale.",
    summaryZhTw:
      "印著花鳥或外國風景的鐵皮餅乾盒，餅乾吃完後裝針線、票據和雜物，盒蓋上的圖案磨得發白。",
  },
  军用水壶: {
    titleEn: "Army Canteen",
    titleZhTw: "軍用水壺",
    summaryEn:
      "An olive-green aluminum canteen with a canvas strap, dented from use and carried to work and school; the water always tasted faintly of aluminum.",
    summaryZhTw:
      "軍綠色鋁水壺配帆布背帶，壺身磕出凹坑，出門工作、上學都帶著它，壺裡的水總帶著一股鋁味。",
  },
  铁皮青蛙: {
    titleEn: "Tin Frog",
    titleZhTw: "鐵皮青蛙",
    summaryEn:
      "Wind it up and the tin frog hopped along; nobody threw it out even when the green paint chipped, and a few turns of the key on its back set it off.",
    summaryZhTw:
      "擰緊發條就一蹦一蹦的鐵皮青蛙，綠漆掉了一塊也捨不得丟，發條孔在背上，擰幾圈就能跳。",
  },
  陀螺: {
    titleEn: "Spinning Top",
    titleZhTw: "陀螺",
    summaryEn:
      "A wooden top with a steel ball set in its tip, spun by a whip of string; the harder the lash, the longer it turned, and the ball wore bright.",
    summaryZhTw:
      "木陀螺底下嵌一顆鋼珠，繩子一抽就轉起來，抽得越狠轉得越久，尖頭上的鋼珠磨得雪亮。",
  },
  毽子: {
    titleEn: "Shuttlecock",
    titleZhTw: "毽子",
    summaryEn:
      "A few chicken feathers set into a coin wrapped in cloth, kicked up and down until shoes shined and the feathers were battered.",
    summaryZhTw:
      "幾根雞毛插在銅錢和布片裡，踢起來忽上忽下，鞋面都踢得發亮，雞毛常被踢得七零八落。",
  },
  滚铁环: {
    titleEn: "Hoop Rolling",
    titleZhTw: "滾鐵環",
    summaryEn:
      "An iron hoop driven along with a hooked rod, clattering over dirt paths; turns were all in the wrist, and the hook wore down to a stub.",
    summaryZhTw:
      "一根鐵鉤推著鐵環跑，環在土路上「嘩啦嘩啦」響，轉彎全靠手腕，鐵鉤磨得只剩一小截。",
  },
  老鹰捉小鸡: {
    titleEn: "Eagle Catches the Chicks",
    titleZhTw: "老鷹捉小雞",
    summaryEn:
      "One player is the eagle and one the hen, with a line of kids clutching the waist ahead, darting left and right while the hen spreads her arms to block.",
    summaryZhTw:
      "一個人當老鷹，一個人當母雞，後面一隊孩子拽著衣角左躲右閃，母雞張開手臂左攔右擋。",
  },
  斗鸡: {
    titleEn: "Knee Fighting",
    titleZhTw: "鬥雞",
    summaryEn:
      "One leg folded up, hopping on the other to butt opponents with the knee; whoever put both feet down lost, and cotton trousers wore thin at the knees.",
    summaryZhTw:
      "一條腿盤起來，單腳跳著用膝蓋撞對方，誰先雙腳落地誰就輸，膝蓋撞在一起，棉褲都磨薄了。",
  },
  翻花绳: {
    titleEn: "Cat's Cradle",
    titleZhTw: "翻花繩",
    summaryEn:
      "A loop of string woven between fingers, from 'noodles' to 'ox eyes,' could fill an afternoon for two; the string mustn't knot or slip.",
    summaryZhTw:
      "一根線繩在手指間翻來翻去，從「麵條」到「牛眼」，兩個人能玩一下午，繩子不能打結也不能滑掉。",
  },
  竹蜻蜓: {
    titleEn: "Bamboo Dragonfly",
    titleZhTw: "竹蜻蜓",
    summaryEn:
      "Rub the bamboo stem between your palms and the propeller takes off; someone always raced to catch it as it fell, the thin blades humming.",
    summaryZhTw:
      "雙手一搓竹柄，螺旋槳就飛上去，落下來時總有人搶著去接，竹片削得薄，飛起來嗡嗡響。",
  },
  七巧板: {
    titleEn: "Tangram",
    titleZhTw: "七巧板",
    summaryEn:
      "Seven colored wooden pieces rearranged into houses, boats and people; a wrong fit made you scratch your head, and the edges were worn shiny.",
    summaryZhTw:
      "七塊彩色木板拼來拼去，能拼出房子、小船和人，拼錯了就急得抓頭，木板邊角被摸得發亮。",
  },
  弹弓: {
    titleEn: "Slingshot",
    titleZhTw: "彈弓",
    summaryEn:
      "A forked branch and rubber bands, a stone in the pouch pulled back to aim at cicadas and distant bottles; the pocket was always full of picked-up pebbles.",
    summaryZhTw:
      "樹杈做架、橡皮筋做弦，塞一顆石子拉滿，瞄準樹上的蟬和遠處的瓶子，皮兜裡常裝著撿來的石子。",
  },
  街机游戏厅: {
    titleEn: "Arcade",
    titleZhTw: "街機電玩店",
    summaryEn:
      "Rows of arcade cabinets in a dim hall; drop in a token, hear the 'ding,' and the screen lit up while coins jingled in your pocket.",
    summaryZhTw:
      "昏暗的電玩店裡一排街機，投一枚代幣，「叮」一聲，螢幕亮起來，代幣在口袋裡叮噹響。",
  },
  跳房子: {
    titleEn: "Hopscotch",
    titleZhTw: "跳房子",
    summaryEn:
      "Chalk squares drawn on the ground, a sandbag tossed, then hopping on one foot and two; a misstep ended your turn, and the chalk lines got scuffed and redrawn.",
    summaryZhTw:
      "地上用粉筆畫幾排格子，沙包一扔，單腳雙腳跳過去，跳錯就換人，粉筆線被踩得模糊了又重畫。",
  },
  大白兔奶糖: {
    titleEn: "White Rabbit Milk Candy",
    titleZhTw: "大白兔奶糖",
    summaryEn:
      "A White Rabbit candy wrapped in blue-and-white paper with an edible rice-paper layer inside, so milky it stuck to your teeth; the wrapper was smoothed and kept in a book.",
    summaryZhTw:
      "藍白紙包的大白兔奶糖，剝開還有一層糯米紙，奶香濃得黏牙，糖紙撫平了夾在書裡收藏。",
  },
  水果罐头: {
    titleEn: "Canned Fruit",
    titleZhTw: "水果罐頭",
    summaryEn:
      "Peaches and mandarin segments in syrup inside a glass jar; the lid twisted open for a sweetness usually saved for when you were sick, and the syrup was almost cloying.",
    summaryZhTw:
      "玻璃瓶裡泡著糖水和黃桃、橘瓣，瓶蓋轉開，只有生病時才吃得上的甜，瓶裡的糖水甜得有點膩。",
  },
  北冰洋汽水: {
    titleEn: "Beibingyang Soda",
    titleZhTw: "北冰洋汽水",
    summaryEn:
      "Orange soda in a glass bottle; pry off the cap, hear the fizz, and drink — then return the bottle, water droplets running down your fingers.",
    summaryZhTw:
      "玻璃瓶裝的橘子汽水，瓶蓋一撬「噗」地冒氣，喝完還要把瓶子還回去，瓶身的水珠順著手指流。",
  },
  方便面: {
    titleEn: "Instant Noodles",
    titleZhTw: "泡麵",
    summaryEn:
      "Fried instant noodles in a paper or plastic bag: crushed with seasoning and eaten dry, or soaked in hot water; you always saved a little of the seasoning packet.",
    summaryZhTw:
      "紙袋或塑膠袋裝的油炸泡麵，捏碎了撒調味粉乾吃，泡著吃又是另一回事，調味包總要留一點慢慢用。",
  },
  爆米花: {
    titleEn: "Puffed Rice",
    titleZhTw: "爆米花",
    summaryEn:
      "The black iron canister turned over the fire, the master stomped, and with a bang a puff of white smoke scattered puffed rice everywhere while kids covered their ears.",
    summaryZhTw:
      "黑鐵罐在火上轉，師傅一踩，「砰」的一聲，白煙裡蹦出一地爆米花，孩子們摀著耳朵等那一聲響。",
  },
  糖葫芦: {
    titleEn: "Candied Hawthorn Skewer",
    titleZhTw: "糖葫蘆",
    summaryEn:
      "Hawthorns on a bamboo skewer coated in crisp sugar; one bite cracked through, so sour your eyes squinted, the sugar shell brittle and bright in the cold wind.",
    summaryZhTw:
      "山楂串在竹籤上，裹一層脆糖，咬下去「咔」一聲，酸得瞇眼，糖殼在冷風裡凍得又脆又亮。",
  },
  烤红薯: {
    titleEn: "Roasted Sweet Potato",
    titleZhTw: "烤番薯",
    summaryEn:
      "A drum turned into an oven, sweet potatoes buried in the embers; split open it steamed, tossed from hand to hand, the flesh golden with syrup seeping at the edges.",
    summaryZhTw:
      "鐵皮桶改的烤爐，番薯埋在炭灰裡，掰開時熱氣直冒，手心被燙得來回倒，番薯肉金黃，邊上流著糖汁。",
  },
  冰袋: {
    titleEn: "Ice Bag Drink",
    titleZhTw: "冰袋",
    summaryEn:
      "A dime a bag of colored ice water; bite a corner and sip slowly until your tongue was dyed, the bitten corner always squeezed crumpled.",
    summaryZhTw:
      "一毛錢一袋的彩色冰水，咬開一角慢慢吸，喝完舌頭都染了色，咬開的一角總被捏得皺巴巴。",
  },
  果丹皮: {
    titleEn: "Hawthorn Fruit Leather",
    titleZhTw: "果丹皮",
    summaryEn:
      "Deep red sheets of hawthorn rolled into scrolls, sweet and sour; a dime bought several, and the paper came away sticky with sugar.",
    summaryZhTw:
      "山楂做的深紅色薄片，捲成一捲，酸酸甜甜，一毛錢能買好幾捲，展開時紙上還黏著糖漬。",
  },
  麦丽素: {
    titleEn: "Chocolate Malted Balls",
    titleZhTw: "麥麗素",
    summaryEn:
      "Chocolate balls in a little red bag: bite through the shell to a crisp malt center, the bag printed with the three characters 'Mai Li Su.'",
    summaryZhTw:
      "紅色小袋裝的巧克力豆，咬開脆殼，裡面是酥酥的麥芽心，紅色小袋上印著麥麗素三個字。",
  },
  酸梅粉: {
    titleEn: "Sour Plum Powder",
    titleZhTw: "酸梅粉",
    summaryEn:
      "Little bags of sour plum powder with a tiny colored spoon, eaten one scoop at a time until your mouth puckered, the powder fine as dust.",
    summaryZhTw:
      "小袋裝的酸梅粉，配一把彩色小匙，一匙一匙舀著吃，酸得直咂嘴，小匙舀起一匙，粉末細細的。",
  },
  棉花糖: {
    titleEn: "Cotton Candy",
    titleZhTw: "棉花糖",
    summaryEn:
      "A spoonful of sugar into the spinning drum, a bamboo stick twirled, and out came a cloud of white floss that melted on the tongue, shrinking as it drifted in the wind.",
    summaryZhTw:
      "一匙白糖倒進轉盤，竹籤一轉，就捲出一大團白棉花，入口即化，糖絲在風裡輕輕晃，越縮越小。",
  },
  小浣熊干脆面: {
    titleEn: "Little Raccoon Crunchy Noodles",
    titleZhTw: "小浣熊乾脆麵",
    summaryEn:
      "A fifty-cent bag of crunchy noodles, crushed and dusted with seasoning, with a Water Margin card tucked inside; kids could recite every hero's nickname.",
    summaryZhTw:
      "五毛錢一包的乾脆麵，麵餅捏碎撒調味粉，袋裡還藏著一張水滸卡，卡片上的水滸人物能背出綽號。",
  },
  露天电影: {
    titleEn: "Open-Air Movie",
    titleZhTw: "露天電影",
    summaryEn:
      "Two bamboo poles holding up a white sheet; once it was dark the whole village carried stools to watch — the front of the screen was packed, and so was the back.",
    summaryZhTw:
      "兩根竹竿撐起一塊白布，天一黑，全村人搬著板凳來看電影，布幕正面坐滿人，背面也坐著人。",
  },
  黑白电视机: {
    titleEn: "Black-and-White TV",
    titleZhTw: "黑白電視機",
    summaryEn:
      "A nine- or twelve-inch black-and-white set with an antenna on top; a bad signal meant a screen full of snow, and a floral dust cover usually draped over it.",
    summaryZhTw:
      "九吋或十二吋的黑白電視，頂上支著天線，訊號不好就滿螢幕雪花，螢幕前常罩著一塊碎花防塵布。",
  },
  双卡录音机: {
    titleEn: "Double Cassette Recorder",
    titleZhTw: "雙卡錄音機",
    summaryEn:
      "A recorder that played two cassettes at once, carried to the park to become the center of attention; two speakers left and right, loud and clear.",
    summaryZhTw:
      "能放兩捲磁帶的雙卡錄音機，提著去公園，音樂一響就是全場焦點，兩個喇叭一左一右，聲音很響。",
  },
  红灯收音机: {
    titleEn: "Red Lantern Radio",
    titleZhTw: "紅燈收音機",
    summaryEn:
      "A Red Lantern radio in a wooden or plastic case; turn the knob slowly and it hissed as you searched for a station, the speaker covered in pale mesh cloth.",
    summaryZhTw:
      "木殼或塑膠殼的紅燈牌收音機，旋鈕慢慢轉，找台時「沙沙」響，喇叭上蒙著一層淺色的網布。",
  },
  磁带随身听: {
    titleEn: "Cassette Walkman",
    titleZhTw: "卡帶隨身聽",
    summaryEn:
      "A palm-sized player, a cassette inside, the earphone cord threaded out through your sleeve — listening as you walked, the foam earpads worn black.",
    summaryZhTw:
      "巴掌大的隨身聽，塞一捲卡帶，耳機線從袖口穿出來，走路都在聽，海綿耳機套用久了磨得發黑。",
  },
  连环画: {
    titleEn: "Picture-Story Book",
    titleZhTw: "連環畫",
    summaryEn:
      "A palm-sized illustrated booklet, one picture and a line of text per page, a few cents each; you could squat by the bookstall for ages, pages worn and curled.",
    summaryZhTw:
      "巴掌大的小人書，一頁一圖一行字，幾分錢一本，蹲在書攤前能看半天，書頁被翻得發毛捲邊。",
  },
  录像厅: {
    titleEn: "Video Hall",
    titleZhTw: "錄影廳",
    summaryEn:
      "A small room with the curtains drawn, one TV and one VCR; a few cents bought an evening of martial-arts films, tonight's title chalked on a blackboard.",
    summaryZhTw:
      "拉上窗簾的小房間，一台電視一台錄影機，幾毛錢看一晚上武打片，黑板上用粉筆寫著今晚的片名。",
  },
  卡拉OK: {
    titleEn: "Karaoke",
    titleZhTw: "卡拉OK",
    summaryEn:
      "Hook a microphone to the TV and start the backing track, and anyone could get up and sing; nobody minded going off-key, the mic cable dragging across the floor.",
    summaryZhTw:
      "電視接上麥克風，伴唱帶一轉，誰都能上去唱一首，走音也沒人管，麥克風線在地上拖來拖去。",
  },
  春节联欢晚会: {
    titleEn: "Spring Festival Gala",
    titleZhTw: "春節聯歡晚會",
    summaryEn:
      "On New Year's Eve the family gathered around the TV from the opening number to 'Unforgettable Tonight,' wrapping dumplings along the way; the skits' lines were quoted by the next day.",
    summaryZhTw:
      "除夕夜一家人圍著電視，從開場歌舞看到《難忘今宵》，中間還要包餃子，小品裡的台詞第二天就會流行。",
  },
  大闹天宫: {
    titleEn: "Havoc in Heaven",
    titleZhTw: "大鬧天宮",
    summaryEn:
      "A color animation from the Shanghai Animation Film Studio; the Monkey King stamps and the clouds churn — a myth for generations, with opera-inspired masks and cloud patterns.",
    summaryZhTw:
      "上海美影廠的彩色動畫，孫悟空一跺腳，雲彩都跟著翻，是幾代人的神話啟蒙，臉譜和雲紋都帶著京劇的影子。",
  },
  广播体操: {
    titleEn: "Radio Calisthenics",
    titleZhTw: "廣播體操",
    summaryEn:
      "The loudspeaker announced 'Now let's begin radio calisthenics,' and the playground stretched and bent in unison; someone always did it backward, with the leader up on the platform.",
    summaryZhTw:
      "喇叭裡一響「現在開始做廣播體操」，操場上齊刷刷伸手彎腰，動作總有人做反，帶操的人站在前面台子上。",
  },
  评书广播: {
    titleEn: "Storytelling Radio",
    titleZhTw: "評書廣播",
    summaryEn:
      "At half past noon the radio rapped its wooden block: 'Last time we left off...' — chopsticks set down mid-meal, and at the cliffhanger, 'tune in next time.'",
    summaryZhTw:
      "中午十二點半，收音機裡醒木一拍，「上回書說到」，飯碗都放下了，說到關鍵處就「且聽下回分解」。",
  },
  红白蓝胶袋: {
    titleEn: "Red-White-Blue Bag",
    titleZhTw: "紅白藍膠袋",
    summaryEn:
      "A heavy nylon bag with red, white and blue stripes, used for moving, shopping and trips home; zip it up and it became a suitcase.",
    summaryZhTw:
      "紅白藍三色條紋的厚尼龍袋，搬家、辦貨、回老家都靠它，拉鍊一拉就是一隻行李箱。",
  },
  "红A胶桶": {
    titleEn: "Red A Plastic Bucket",
    titleZhTw: "紅A膠桶",
    summaryEn:
      "A red plastic bucket printed 'RED A' in white, used for water, laundry and pickled vegetables; the rim went pale from knocks but nobody threw it out.",
    summaryZhTw:
      "紅色塑膠桶印著白色「RED A」，裝水、洗衣、醃菜都用它，桶沿磕得發白也捨不得丟。",
  },
  火水炉: {
    titleEn: "Kerosene Stove",
    titleZhTw: "煤油爐",
    summaryEn:
      "A tin-bodied stove with a cotton wick that needed pumping and preheating, used for rice and soup; the smell of kerosene was the base note of estate kitchens.",
    summaryZhTw:
      "鐵皮爐身、棉芯點火，要打氣、要預熱的煤油爐，煮飯煲湯都靠它，煤油味是屋邨廚房的底味。",
  },
  康乐棋: {
    titleEn: "Carrom Board",
    titleZhTw: "康樂棋",
    summaryEn:
      "A square wooden board with netted pockets at the four corners; flick a piece with your finger to knock the opponent's into a hole — played in estate corridors and herbal tea shops.",
    summaryZhTw:
      "四角帶網袋的方形木盤，手指一彈棋子就把對方打進洞裡，屋邨走廊、涼茶鋪都能擺一局。",
  },
  摇摇: {
    titleEn: "Yo-Yo",
    titleZhTw: "溜溜球",
    summaryEn:
      "Two plastic discs joined by a string, flipped up and down with a flick of the wrist; during break the corridors buzzed with the whir of strings.",
    summaryZhTw:
      "兩只塑膠圓盤中間繞一根繩，手腕一抖就上下翻飛，課間走廊裡全是「嗡嗡」的繩子聲。",
  },
  玻璃樽维他奶: {
    titleEn: "Bottled Vitasoy",
    titleZhTw: "玻璃瓶維他奶",
    summaryEn:
      "Soy milk in a squat glass bottle, sipped through a straw on the doorstep of a corner shop; the bottle went back when you finished, clinking crisply.",
    summaryZhTw:
      "矮胖玻璃瓶裝的豆奶，插一根吸管坐在雜貨店門口喝，喝完把瓶子還回去，玻璃碰撞聲很清脆。",
  },
  飞机榄: {
    titleEn: "Airplane Olive",
    titleZhTw: "飛機欖",
    summaryEn:
      "Green olives cured in licorice and salt, wrapped in paper folded like a little airplane; salty-sweet in the mouth, a few cents a pack on the way home.",
    summaryZhTw:
      "甘草和鹽醃過的青欖，用紙包成小飛機形狀，含在嘴裡又鹹又甘，放學路上一點零錢一包。",
  },
  欢乐今宵: {
    titleEn: "Enjoy Yourself Tonight",
    titleZhTw: "歡樂今宵",
    summaryEn:
      "After dinner the whole family crowded around the TV, humming the theme song; song, dance, skits and games took turns until half past ten and nobody wanted bed.",
    summaryZhTw:
      "晚飯後全家擠在電視機前，主題曲一響就跟著哼，歌舞、短劇和遊戲環節輪著來，看到十點半還不想睡。",
  },
  狮子山下: {
    titleEn: "Below the Lion Rock",
    titleZhTw: "獅子山下",
    summaryEn:
      "A black-and-white or color anthology drama about estates, factories and neighbors; when the theme song played, plenty of people hummed along softly.",
    summaryZhTw:
      "黑白或彩色電視裡播的單元劇，講屋邨、工廠和街坊的小事，主題曲一響，很多人跟著輕輕唱。",
  },
  大同电锅: {
    titleEn: "Tatung Rice Cooker",
    titleZhTw: "大同電鍋",
    summaryEn:
      "A round stainless-steel outer pot with rice or soup in the inner pot; press the switch with a click, and when it popped up the whole room smelled of rice.",
    summaryZhTw:
      "圓圓的不鏽鋼外鍋，內鍋放米放湯，按下去「咔」一聲，跳起來時整間屋子都是飯香。",
  },
  蓝白拖: {
    titleEn: "Blue-and-White Slippers",
    titleZhTw: "藍白拖",
    summaryEn:
      "Blue-and-white plastic sandals with thin soles, worn out in the rain, slapping from the alley mouth all the way to the end of the street.",
    summaryZhTw:
      "藍白相間的塑膠拖鞋，鞋底薄薄一片，下雨天穿出門，啪嗒啪嗒從巷口響到街尾。",
  },
  阿嬷花布包: {
    titleEn: "Grandma's Floral Bag",
    titleZhTw: "阿嬤花布包",
    summaryEn:
      "A tote sewn from floral cloth in reds and greens, used for vegetables, fruit and the grandchildren's clothes; Grandma never left home without it.",
    summaryZhTw:
      "碎花布縫的提包，紅紅綠綠，裝菜、裝水果、裝孫子的衣服，阿嬤出門總提著它。",
  },
  尪仔标: {
    titleEn: "Paper Character Cards",
    titleZhTw: "尪仔標",
    summaryEn:
      "Round paper cards printed with cartoon characters, flipped, flicked, or compared by size; pockets bulged full, every card creased at the corners.",
    summaryZhTw:
      "印著卡通人物的圓形紙牌，拍翻、彈遠、比大小，口袋裝得鼓鼓的，邊角全是摺痕。",
  },
  纸娃娃: {
    titleEn: "Paper Dolls",
    titleZhTw: "紙娃娃",
    summaryEn:
      "A cardboard doll with sets of clothes; cut along the dotted lines, fold the tabs over the shoulders, and you could change outfits all afternoon.",
    summaryZhTw:
      "硬紙板印的娃娃和一套套衣服，沿虛線剪下來，小紙片往肩上一折，就能換裝玩一下午。",
  },
  王子面: {
    titleEn: "Prince Noodles",
    titleZhTw: "王子麵",
    summaryEn:
      "A tiny pack of crunchy noodles, crushed and shaken with seasoning powder, salty and crisp; eaten secretly at break, fingers coated in powder.",
    summaryZhTw:
      "小小一包乾脆麵，先捏碎再搖調味粉，鹹香酥脆，課間偷偷吃，手指上全是粉。",
  },
  乖乖: {
    titleEn: "Kuai Kuai Corn Puffs",
    titleZhTw: "乖乖",
    summaryEn:
      "A green-packaged corn puff snack that often came with a small toy or comic; placed on the desk before exams, grown-ups said it would keep good luck on your side.",
    summaryZhTw:
      "綠色包裝的玉米脆零食，裡面常附小玩具或漫畫，考試前放在桌上，大人說能「乖乖」保平安。",
  },
  布袋戏: {
    titleEn: "Glove Puppet Theater",
    titleZhTw: "布袋戲",
    summaryEn:
      "Palm puppets at the temple gate or on TV, dressed in embroidered costumes; one flick of the puppeteer's fingers and the character swung sleeves, struck a pose and turned a somersault.",
    summaryZhTw:
      "廟口或電視裡的掌中戲，木偶穿著繡花戲服，師傅手指一翻，角色就甩袖、亮相、翻跟斗。",
  },
  包青天: {
    titleEn: "Justice Bao",
    titleZhTw: "包青天",
    summaryEn:
      "When the eight o'clock drama began, the whole family set down their bowls to watch Judge Bao hold court; everyone could hum 'Kaifeng has a Justice Bao.'",
    summaryZhTw:
      "晚上八點檔一開播，全家放下碗筷看包大人升堂，主題曲「開封有個包青天」人人都會哼。",
  },
  熔岩灯: {
    titleEn: "Lava Lamp",
    titleZhTw: "熔岩燈",
    summaryEn:
      "Colored wax blobs drifting up and down in a clear glass bottle once the base warmed; with the lights off, it looked like a small bottle of breathing sunset.",
    summaryZhTw:
      "透明玻璃瓶裡裝著彩色蠟塊，底座一熱就慢慢上浮下沉，關了燈看，像一小瓶會呼吸的晚霞。",
  },
  特百惠保鲜盒: {
    titleEn: "Tupperware Container",
    titleZhTw: "特百惠保鮮盒",
    summaryEn:
      "A translucent plastic box with a colored lid that sealed with a light press, used for leftovers, pickled fruit and packed lunches; they stacked up in the fridge.",
    summaryZhTw:
      "半透明塑膠盒配彩色蓋子，輕輕一按就密封，裝剩菜、醃水果、帶便當，冰箱裡疊成一疊。",
  },
  呼啦圈: {
    titleEn: "Hula Hoop",
    titleZhTw: "呼啦圈",
    summaryEn:
      "A big colored plastic ring spun around the waist, usually dropping after a few turns; the yard and hallway echoed with thuds on the ground.",
    summaryZhTw:
      "彩色塑膠大圓環，往腰上一套就扭，轉不了幾圈就掉，院子裡、走廊上全是撞地的咚咚聲。",
  },
  芭比娃娃: {
    titleEn: "Barbie Doll",
    titleZhTw: "芭比娃娃",
    summaryEn:
      "A plastic doll with blonde hair, a tiny waist and a pink gown, with clothes and shoes to change; brushing her hair, you always feared pulling out a tuft.",
    summaryZhTw:
      "金髮、細腰、穿粉色禮服的塑膠娃娃，衣服和鞋子能換，梳頭時總怕扯掉一撮頭髮。",
  },
  可口可乐玻璃瓶: {
    titleEn: "Coca-Cola Glass Bottle",
    titleZhTw: "可口可樂玻璃瓶",
    summaryEn:
      "A contoured bottle with a metal cap; open a chilled Coke and it fizzes, one sip stings the throat, and the empty bottle went back for the deposit.",
    summaryZhTw:
      "弧線瓶身、金屬瓶蓋，冰過的汽水一開就冒氣，喝一口辣喉嚨，空瓶還要拿回去退。",
  },
  黄箭口香糖: {
    titleEn: "Juicy Fruit Gum",
    titleZhTw: "黃箭口香糖",
    summaryEn:
      "Long strips of gum in yellow paper; tearing it open released a minty sweetness, chewed long after the flavor was gone, the wrapper folded into a little boat.",
    summaryZhTw:
      "黃色紙包裝的長條口香糖，撕開先聞到薄荷甜味，嚼到沒味還捨不得吐，糖紙摺成小船。",
  },
  猫和老鼠: {
    titleEn: "Tom and Jerry",
    titleZhTw: "湯姆貓與傑利鼠",
    summaryEn:
      "Tom the cat chases Jerry the mouse and never catches him; pianos crash, plates fly, and the whole family laughs out loud.",
    summaryZhTw:
      "湯姆貓追傑利鼠，追了幾十年也沒追到，鋼琴砸下來、盤子飛過來，全家看得笑出聲。",
  },
  变形金刚: {
    titleEn: "Transformers",
    titleZhTw: "變形金剛",
    summaryEn:
      "Robot toys that turned into cars and planes with a few folds; when the click-click transformation sound came on TV, kids copied it right away.",
    summaryZhTw:
      "能變成汽車、飛機的機器人玩具，掰幾下就變形，電視裡「咔咔」的變形聲一響，小孩就跟著學。",
  },
  象印保温瓶: {
    titleEn: "Zojirushi Thermos",
    titleZhTw: "象印保溫瓶",
    summaryEn:
      "A round, plump thermos with a red or stainless-steel shell that poured at a press — hot water in winter, ice water in summer, its body always polished bright.",
    summaryZhTw:
      "圓圓胖胖的保溫壺，紅色或不鏽鋼外殼，一按就出水，冬天裝熱水，夏天裝冰水，壺身總被擦得發亮。",
  },
  玻璃风铃: {
    titleEn: "Glass Wind Chime",
    titleZhTw: "玻璃風鈴",
    summaryEn:
      "A string of glass chimes hung under the eaves, tinkling in the breeze; during summer naps the sound drifted in through the window.",
    summaryZhTw:
      "屋簷下掛一串玻璃風鈴，風一吹叮叮噹噹，夏天午睡時，聲音從窗口一直飄進屋裡。",
  },
  "Game Boy": {
    titleEn: "Game Boy",
    titleZhTw: "Game Boy",
    summaryEn:
      "A gray-green handheld with cartridges and four AA batteries, its screen tinted green; played under the covers, the batteries were dead by the next day.",
    summaryZhTw:
      "灰綠色掌機，插卡帶、裝四顆電池，螢幕泛綠，躲在被窩裡玩，第二天電池就沒電了。",
  },
  拓麻歌子: {
    titleEn: "Tamagotchi",
    titleZhTw: "電子雞",
    summaryEn:
      "An egg-shaped electronic pet clipped to your backpack; a peek during class to feed it and clean up, and losing one left you sad for half a day.",
    summaryZhTw:
      "雞蛋形的小電子寵物，掛在書包上，上課偷偷看一眼，餵飯、清便便，養死了還會難過半天。",
  },
  四驱车: {
    titleEn: "Mini 4WD",
    titleZhTw: "四驅車",
    summaryEn:
      "A palm-sized mini racer with a motor you wound yourself and tires you swapped; send it down the plastic track and it flew off at the first fast corner.",
    summaryZhTw:
      "巴掌大的迷你賽車，自己繞馬達、換輪胎，放進塑膠軌道裡跑，彎道一快就飛出賽道。",
  },
  森永牛奶糖: {
    titleEn: "Morinaga Milk Caramel",
    titleZhTw: "森永牛奶糖",
    summaryEn:
      "A small box of milk caramels; tear the carton and the smell of caramel and milk rose, each piece melting slowly in the mouth, the wrapper too precious to toss.",
    summaryZhTw:
      "小小一盒牛奶糖，紙盒一撕就聞到焦糖和奶香，含在嘴裡慢慢化，糖紙捨不得馬上丟。",
  },
  不二家棒棒糖: {
    titleEn: "Fujiya Lollipop",
    titleZhTw: "不二家棒棒糖",
    summaryEn:
      "A lollipop in clear wrapping with a smiley face printed on the candy; it dyed your tongue, and the stick was kept as a little toy.",
    summaryZhTw:
      "透明包裝的棒棒糖，糖面印著笑臉，吃完舌頭變色，棒子還要留著當小玩具。",
  },
  奥特曼: {
    titleEn: "Ultraman",
    titleZhTw: "超人力霸王",
    summaryEn:
      "One monster per episode, and when the light on his chest flashed he fired his beam; kids draped a towel like a cape and mimicked the transformation in the living room.",
    summaryZhTw:
      "電視裡一集打一隻怪獸，胸前燈一閃就放光線，孩子披著毛巾當披風，在客廳裡模仿變身。",
  },
  樱桃小丸子: {
    titleEn: "Chibi Maruko-chan",
    titleZhTw: "櫻桃小丸子",
    summaryEn:
      "Short-haired Maruko in a red skirt, with Grandpa, her sister and a dog at home; aired at dinnertime, it was the perfect show to eat along with.",
    summaryZhTw:
      "短頭髮、紅裙子的小丸子，家裡有爺爺、姊姊和一隻狗，晚飯時間播出，邊吃邊看最下飯。",
  },
  骨瓷茶杯: {
    titleEn: "Bone China Teacup",
    titleZhTw: "骨瓷茶杯",
    summaryEn:
      "A thin white bone-china cup painted with small flowers and a gilded rim; brewing black tea meant warming the cup first, then wiping it dry with care.",
    summaryZhTw:
      "薄薄的白色骨瓷杯，杯壁畫著小花，杯沿描金，泡紅茶時先溫杯，喝完還要輕輕擦乾。",
  },
  玩具兵: {
    titleEn: "Toy Soldiers",
    titleZhTw: "玩具兵",
    summaryEn:
      "A bag of little green plastic soldiers — standing, kneeling, holding rifles — arrayed for battle on the carpet; losing one felt like losing a whole unit.",
    summaryZhTw:
      "一袋綠色塑膠小兵，站姿、跪姿、拿槍的都有，擺在地毯上打仗，少一個就像少了整支部隊。",
  },
  憨豆先生: {
    titleEn: "Mr. Bean",
    titleZhTw: "豆豆先生",
    summaryEn:
      "A nearly wordless physical comedy: Mr. Bean drives a yellow Mini with his teddy bear, and after every mishap wears an innocent face while the family laughs helplessly.",
    summaryZhTw:
      "幾乎不說話的面部喜劇，豆豆先生開著黃色小車、帶著小熊，闖禍後一臉無辜，全家笑得停不下來。",
  },
  香蕉牛奶: {
    titleEn: "Banana Milk",
    titleZhTw: "香蕉牛奶",
    summaryEn:
      "A plump plastic bottle with a yellow label printed with a banana; chilled it was sweet and smooth, and the bottle was too nice to throw away.",
    summaryZhTw:
      "胖胖的塑膠瓶，黃色標籤上印著香蕉，冰過以後香甜順口，喝完瓶子捨不得丟。",
  },
  大长今: {
    titleEn: "Dae Jang Geum",
    titleZhTw: "大長今",
    summaryEn:
      "A story of a court physician and royal kitchen life in Joseon; the whole family followed it after dinner, and even non-viewers could hum the theme.",
    summaryZhTw:
      "朝鮮宮廷裡的醫女與廚房故事，晚飯後全家追著看，主題曲一響，連不追劇的人也能哼兩句。",
  },
  蓝色生死恋: {
    titleEn: "Autumn in My Heart",
    titleZhTw: "藍色生死戀",
    summaryEn:
      "Late-autumn woods, piano and tears — a love story of mismatched siblings; when the theme played, plenty of people found their eyes reddening.",
    summaryZhTw:
      "深秋的樹林、鋼琴和眼淚，兄妹錯位的愛情故事，主題曲一響，很多人跟著紅了眼眶。",
  },
  藤球: {
    titleEn: "Sepak Takraw",
    titleZhTw: "藤球",
    summaryEn:
      "A hollow ball woven from rattan, kept aloft by a circle of players using feet, knees and heads; they kept going until the tops of their feet turned red.",
    summaryZhTw:
      "用藤條編的空心球，幾個人圍成一圈，用腳、膝、頭顛著不讓它落地，踢到腳背發紅也不停。",
  },
  越南绿豆糕: {
    titleEn: "Vietnamese Mung Bean Cake",
    titleZhTw: "越南綠豆糕",
    summaryEn:
      "A small square of mung bean cake that melts on the tongue, sweet with a beany fragrance; perfect with tea, arranged neatly in a tin.",
    summaryZhTw:
      "小小一方綠豆糕，入口即化，甜中帶豆香，配茶剛好，鐵盒裡一格一格碼得整整齊齊。",
  },
  俄罗斯套娃: {
    titleEn: "Russian Nesting Dolls",
    titleZhTw: "俄羅斯套娃",
    summaryEn:
      "Wooden dolls nested one inside another, from large to small, each with nearly the same painted face; the smallest was no bigger than a fingernail.",
    summaryZhTw:
      "一個套一個的木娃娃，從大到小排開，每個都畫著差不多的臉，最小的那隻只有指甲蓋大。",
  },
  德国小熊软糖: {
    titleEn: "Gummy Bears",
    titleZhTw: "德國小熊軟糖",
    summaryEn:
      "Gummy bears in a clear bag in red, yellow and green, springy to the touch; you picked by color first, then licked the bag clean.",
    summaryZhTw:
      "透明袋裡的小熊軟糖，紅黃綠各色，捏起來彈彈的，先挑顏色再吃，最後把袋子舔乾淨。",
  },
};
