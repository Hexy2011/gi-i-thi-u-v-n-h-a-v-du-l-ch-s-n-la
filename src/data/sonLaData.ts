import { RICH_NARRATIONS } from './richNarrations';

export type Language = 'vi' | 'en';

export type TabKey = 'ditich' | 'danhthang' | 'dantoc' | 'nghethuat';

export interface BilingualText {
  vi: string;
  en: string;
}

export interface HistoricalSite {
  id: string;
  category: 'ditich';
  rank: BilingualText;
  name: BilingualText;
  location: BilingualText;
  summary: BilingualText;
  audioScript: BilingualText;
  image: string;
  videoUrl: string;
}

export interface ScenicSpot {
  id: string;
  category: 'danhthang';
  highlight: BilingualText;
  name: BilingualText;
  location: BilingualText;
  summary: BilingualText;
  audioScript: BilingualText;
  image: string;
  videoUrl: string;
}

export interface EthnicGroup {
  id: string;
  name: BilingualText;
  features: BilingualText;
}

export interface ArtOrCuisineItem {
  id: string;
  type: 'art' | 'cuisine';
  name: BilingualText;
  description: BilingualText;
  image: string;
}

export interface SonLaDataset {
  projectInfo: {
    title: BilingualText;
    subtitle: BilingualText;
  };
  historicalSites: HistoricalSite[];
  scenicSpots: ScenicSpot[];
  ethnicGroups: EthnicGroup[];
  artsAndCuisine: ArtOrCuisineItem[];
}

export const sonLaData: SonLaDataset = {
  projectInfo: {
    title: {
      vi: 'Khám phá Di sản, Danh thắng & Văn hóa Sơn La',
      en: 'Explore Son La Heritage, Landscapes & Culture',
    },
    subtitle: {
      vi: 'Mô hình STEM Khối đa diện thông minh tích hợp QR & Thuyết minh số',
      en: 'Smart Polyhedron STEM Model with QR & Digital Audio Guide',
    },
  },
  historicalSites: [
    {
      id: 'nha-tu-son-la',
      category: 'ditich',
      rank: {
        vi: 'Di tích Quốc gia đặc biệt (2014)',
        en: 'Special National Relic (2014)',
      },
      name: {
        vi: 'Nhà tù Sơn La & Cây đào Tô Hiệu',
        en: 'Son La Prison & To Hieu Peach Tree',
      },
      location: {
        vi: 'Đồi Khau Cả, P. Tô Hiệu, TP. Sơn La',
        en: 'Khau Ca Hill, To Hieu Ward, Son La City',
      },
      summary: {
        vi: "Xây dựng năm 1908, mở rộng lên 2.170 m², tường đá dày 40 cm khắc nghiệt. Nơi đây từng giam giữ hơn 1.000 chiến sĩ cách mạng (Tô Hiệu, Trường Chinh, Lê Duẩn...) và biến thành 'Trường học cách mạng'. Cây đào Tô Hiệu bên xà lim chéo là biểu tượng bất khuất.",
        en: "Built in 1908 and expanded to 2,170 m² with harsh 40 cm stone walls. It detained over 1,000 revolutionary soldiers (To Hieu, Truong Chinh, Le Duan...) and became a 'Revolutionary School'. The To Hieu peach tree symbolizes indomitable spirit.",
      },
      audioScript: {
        vi: 'Di tích Quốc gia đặc biệt Nhà tù Sơn La nằm trên đồi Khau Cả, được thực dân Pháp xây dựng năm 1908. Dù chế độ giam cầm khắc nghiệt, các chiến sĩ cộng sản đã biến nơi đây thành trường học cách mạng, gắn liền với biểu tượng Cây đào Tô Hiệu kiên trung.',
        en: 'Son La Prison Special National Relic on Khau Ca Hill was built by French colonialists in 1908. Despite harsh conditions, revolutionaries turned it into a revolutionary school, symbolized by the resilient To Hieu peach tree.',
      },
      image: 'images/nha-tu-son-la.jpg',
      videoUrl: '',
    },
    {
      id: 'rung-ban-nhot',
      category: 'ditich',
      rank: {
        vi: 'Di tích lịch sử cấp tỉnh (2008)',
        en: 'Provincial Historical Relic (2008)',
      },
      name: {
        vi: 'Rừng bản Nhọt & Đền thờ Đại tướng Võ Nguyên Giáp',
        en: 'Ban Nhot Forest & General Vo Nguyen Giap Temple',
      },
      location: {
        vi: 'Xã Gia Phù, H. Phù Yên, Sơn La',
        en: 'Gia Phu Commune, Phu Yen District, Son La',
      },
      summary: {
        vi: 'Khu rừng nguyên sinh rộng hơn 300 ha là nơi Đại tướng Võ Nguyên Giáp cùng các đại đoàn chủ lực dừng chân năm 1954 trên đường tiến quân vào Chiến dịch Điện Biên Phủ. Đền thờ kiến trúc nhà sàn 2 tầng mái ngói mũi hài, kết hợp bảo tồn đa dạng sinh học.',
        en: 'A 300-hectare primeval forest where General Vo Nguyen Giap and main divisions rested in 1954 en route to the Dien Bien Phu Campaign. The 2-story stilt-house temple preserves both revolutionary history and forest biodiversity.',
      },
      audioScript: {
        vi: 'Rừng bản Nhọt tại xã Gia Phù, huyện Phù Yên rộng hơn 300 héc-ta, là nơi che chở cho Đại tướng Võ Nguyên Giáp và bộ đội hành quân tham gia chiến dịch Điện Biên Phủ năm 1954. Nơi đây có đền thờ Đại tướng mang đậm kiến trúc nhà sàn Tây Bắc.',
        en: 'Spanning over 300 hectares in Phu Yen, Ban Nhot Forest sheltered General Vo Nguyen Giap and troops marching to Dien Bien Phu in 1954. Today, it features a traditional stilt-house memorial temple dedicated to the General.',
      },
      image: 'images/rung-ban-nhot.jpg',
      videoUrl: '',
    },
    {
      id: 'van-bia-que-lam',
      category: 'ditich',
      rank: {
        vi: 'Di tích lịch sử - VH Quốc gia (1994)',
        en: 'National Historical-Cultural Relic (1994)',
      },
      name: {
        vi: 'Văn bia Quế Lâm ngự chế',
        en: 'Que Lam Ngu Che Stone Stele',
      },
      location: {
        vi: 'Cửa động La, P. Chiềng Lề, TP. Sơn La',
        en: 'La Cave Entrance, Chieng Le Ward, Son La City',
      },
      summary: {
        vi: 'Khắc trực tiếp trên vách đá vôi động La vào mùa xuân năm 1440 bởi vua Lê Thái Tông sau khi dẹp yên vùng biên viễn. Bia kích thước 1,2 m × 0,8 m gồm 10 câu thơ cổ phong (140 chữ Hán) khẳng định chủ quyền lãnh thổ Đại Việt.',
        en: "Carved directly onto the limestone cliff of La Cave in spring 1440 by King Le Thai Tong after pacifying the border region. Measuring 1.2m by 0.8m, the 140-character poem affirms Dai Viet's territorial sovereignty.",
      },
      audioScript: {
        vi: 'Văn bia Quế Lâm ngự chế tại động La được vua Lê Thái Tông cho khắc lên vách đá năm 1440. Bài thơ 140 chữ Hán vừa ca ngợi cảnh đẹp Tây Bắc, vừa khẳng định ý chí bảo vệ chủ quyền thống nhất giang sơn của Đại Việt.',
        en: "The Que Lam Ngu Che stele at La Cave was carved by King Le Thai Tong in 1440. Its 140-character poem praises Northwest scenery while asserting Dai Viet's determination to protect national sovereignty.",
      },
      image: 'images/van-bia-que-lam.jpg',
      videoUrl: '',
    },
    {
      id: 'dinh-chu',
      category: 'ditich',
      rank: {
        vi: 'Di tích lịch sử cấp tỉnh (2013)',
        en: 'Provincial Historical Relic (2013)',
      },
      name: {
        vi: 'Di tích lịch sử - văn hóa Đình Chu',
        en: 'Chu Communal House (Dinh Chu)',
      },
      location: {
        vi: 'Bản Chiềng, xã Quang Huy, H. Phù Yên',
        en: 'Chieng Village, Quang Huy Commune, Phu Yen',
      },
      summary: {
        vi: 'Xây dựng năm 1922 với kiến trúc cột gỗ lim truyền thống, thờ thần bảo hộ Mường Tấc, Tản Viên Sơn Thánh và vua Tự Đức. Tháng 5/1945, nơi đây diễn ra lễ cắt máu ăn thề của Hội Thanh niên yêu nước Phù Yên trước Cách mạng tháng Tám.',
        en: 'Built in 1922 with ironwood pillars, worshiping Muong Tac guardian deities, Saint Tan Vien, and King Tu Duc. In May 1945, Phu Yen patriotic youths held a blood-oath ceremony here ahead of the August Revolution.',
      },
      audioScript: {
        vi: 'Đình Chu ở xã Quang Huy, huyện Phù Yên được xây dựng năm 1922. Không chỉ là nơi sinh hoạt tín ngưỡng của vùng Mường Tấc, ngôi đình còn ghi dấu lễ cắt máu ăn thề kiên trung của thanh niên yêu nước vào tháng 5 năm 1945.',
        en: 'Built in 1922 in Phu Yen, Chu Communal House is both a spiritual center of Muong Tac valley and the historic site of the May 1945 blood-oath ceremony by local patriotic youths.',
      },
      image: 'images/dinh-chu.jpg',
      videoUrl: '',
    },
    {
      id: 'nga-ba-co-noi',
      category: 'ditich',
      rank: {
        vi: 'Di tích lịch sử Quốc gia (2004)',
        en: 'National Historical Relic (2004)',
      },
      name: {
        vi: 'Di tích lịch sử Ngã ba Cò Nòi',
        en: 'Co Noi Crossroads Historical Relic',
      },
      location: {
        vi: 'Xã Cò Nòi, H. Mai Sơn (Giao QL6 & QL37)',
        en: 'Co Noi Commune, Mai Son (Junction of NH6 & NH37)',
      },
      summary: {
        vi: "'Tọa độ lửa' năm 1954 trên tuyến tiếp vận huyết mạch lên Điện Biên Phủ. Hàng nghìn Thanh niên xung phong đã bám trụ dưới mưa bom đạn Pháp, hơn 100 liệt sĩ đã hy sinh để giữ vững mạch máu giao thông cho chiến dịch toàn thắng.",
        en: "The 1954 'Fire Coordinates' on the vital supply route to Dien Bien Phu. Thousands of Youth Volunteers held the line under heavy French bombing, with over 100 martyrs sacrificing their lives to keep transport arteries open.",
      },
      audioScript: {
        vi: 'Ngã ba Cò Nòi là nút giao huyết mạch giữa Quốc lộ 6 và Quốc lộ 37. Trong chiến dịch Điện Biên Phủ năm 1954, nơi đây là tọa độ lửa ghi dấu sự hy sinh anh dũng của hơn 100 liệt sĩ Thanh niên xung phong để giữ vững tuyến đường tiếp vận.',
        en: "Co Noi Crossroads connects National Highways 6 and 37. During the 1954 Dien Bien Phu Campaign, it was a fierce 'fire coordinate' where over 100 Youth Volunteers sacrificed their lives to protect the vital supply line.",
      },
      image: 'images/nga-ba-co-noi.jpg',
      videoUrl: 'https://youtube.com',
    },
  ],
  scenicSpots: [
    {
      id: 'dinh-ta-xua',
      category: 'danhthang',
      highlight: {
        vi: 'Cao 2.879 m • Sống lưng khủng long • Mùa đẹp: Tháng 10 – 4',
        en: '2,879m Elevation • Dinosaur Spine • Best: Oct – Apr',
      },
      name: {
        vi: 'Đỉnh Tà Xùa (Biển mây Tà Xùa)',
        en: 'Ta Xua Peak (Sea of Clouds)',
      },
      location: {
        vi: 'Xã Tà Xùa, H. Bắc Yên, Sơn La',
        en: 'Ta Xua Commune, Bac Yen District, Son La',
      },
      summary: {
        vi: 'Độ cao 2.879 m, nổi tiếng với tuyến trekking Sống lưng khủng long Háng Đồng, mỏm Đầu Rùa, cây táo mèo cô đơn và biển mây bồng bềnh từ tháng 10 đến tháng 4. Đặc sản gồm chè Shan tuyết cổ thụ, rượu táo mèo, thịt trâu gác bếp.',
        en: 'At 2,879m, Ta Xua is famous for the Hang Dong Dinosaur Spine trek, Turtle Head rock, and dense seas of clouds from October to April. Local specialties include ancient Shan Tuyet tea and smoked buffalo meat.',
      },
      audioScript: {
        vi: 'Đỉnh Tà Xùa thuộc huyện Bắc Yên cao 2.879 mét, là thiên đường săn mây nổi tiếng bậc nhất miền Bắc từ tháng 10 đến tháng 4, gắn liền với cung đường Sống lưng khủng long hùng vĩ và hương vị chè Shan tuyết cổ thụ.',
        en: "Rising 2,879 meters in Bac Yen, Ta Xua Peak is Northern Vietnam's premier cloud-hunting paradise from October to April, famous for its dramatic Dinosaur Spine ridge and ancient Shan Tuyet tea.",
      },
      image: 'images/ta-xua.jpg',
      videoUrl: '',
    },
    {
      id: 'doi-che-trai-tim',
      category: 'danhthang',
      highlight: {
        vi: 'Biểu tượng Mộc Châu • Mùa đẹp: Tháng 2 – 4 & 9 – 11',
        en: 'Moc Chau Icon • Best: Feb – Apr & Sep – Nov',
      },
      name: {
        vi: 'Đồi chè Trái Tim Mộc Châu',
        en: 'Moc Chau Heart-Shaped Tea Hill',
      },
      location: {
        vi: 'Bản Ôn, xã Tân Lập, H. Mộc Châu',
        en: 'On Village, Tan Lap Commune, Moc Chau',
      },
      summary: {
        vi: 'Những luống chè Shan tuyết và Ô Long xanh mướt được cắt tỉa tạo hình trái tim lãng mạn giữa cao nguyên. Đẹp nhất vào mùa xuân (tháng 2–4) và mùa thu (tháng 9–11), kết hợp thưởng thức sữa tươi, bê chao, mận hậu.',
        en: 'Lush green Shan Tuyet and Oolong tea rows sculpted into a romantic heart shape on the plateau. Best visited in spring (Feb–Apr) and autumn (Sep–Nov), alongside local fresh milk, fried veal, and plums.',
      },
      audioScript: {
        vi: 'Đồi chè Trái Tim tại xã Tân Lập là biểu tượng du lịch xanh của cao nguyên Mộc Châu. Những luống chè được cắt tỉa khéo léo tạo hình trái tim nổi bật giữa bạt ngàn đồi núi, đẹp nhất vào mùa xuân và mùa thu.',
        en: 'The Heart-Shaped Tea Hill in Tan Lap is the green icon of Moc Chau plateau. Carefully pruned tea rows form a striking heart amid rolling hills, looking its best in spring and autumn.',
      },
      image: 'images/doi-che-trai-tim.jpg',
      videoUrl: '',
    },
    {
      id: 'thac-dai-yem',
      category: 'danhthang',
      highlight: {
        vi: 'Cao 70 m • 9 tầng nước • Mùa đẹp: Tháng 4 – 10',
        en: '70m High • 9 Tiers • Best: Apr – Oct',
      },
      name: {
        vi: 'Thác Dải Yếm (Thác Bản Vặt)',
        en: 'Dai Yem Waterfall (Ban Vat Waterfall)',
      },
      location: {
        vi: 'Bản Vặt, xã Mường Sang, H. Mộc Châu',
        en: 'Vat Village, Muong Sang Commune, Moc Chau',
      },
      summary: {
        vi: 'Thác cao khoảng 70 m chia thành 9 tầng nước đổ xuống trắng xóa, gắn với truyền thuyết dải yếm cứu người của đồng bào Thái. Nằm trong quần thể cùng Cầu kính Tình Yêu 5D, đẹp nhất từ tháng 4 đến tháng 10.',
        en: "Standing 70m tall with 9 cascading tiers, named after a Thai folk legend of a maiden's sash saving her lover. Located next to the 5D Love Glass Bridge, best visited during the rainy season from April to October.",
      },
      audioScript: {
        vi: 'Thác Dải Yếm tại Mộc Châu cao khoảng 70 mét với 9 tầng nước mềm mại, gắn liền với truyền thuyết dân gian cảm động của đồng bào Thái. Mùa nước đổ từ tháng 4 đến tháng 10 là thời điểm thác hùng vĩ nhất.',
        en: 'Dai Yem Waterfall in Moc Chau cascades down 9 tiers from a height of 70 meters, tied to a touching Thai folk legend. From April to October, abundant water makes the falls look most majestic.',
      },
      image: 'images/thac-dai-yem.jpg',
      videoUrl: '',
    },
    {
      id: 'cau-pa-uon',
      category: 'danhthang',
      highlight: {
        vi: 'Trụ cầu cao nhất VN (98,6 m) • Lòng hồ sông Đà',
        en: "Vietnam's Tallest Bridge Pier (98.6m) • Da River",
      },
      name: {
        vi: 'Cầu Pá Uôn (Quỳnh Nhai)',
        en: 'Pa Uon Bridge (Quynh Nhai)',
      },
      location: {
        vi: 'Xã Chiềng Ơn, H. Quỳnh Nhai, Sơn La',
        en: 'Chieng On Commune, Quynh Nhai District, Son La',
      },
      summary: {
        vi: 'Dài hơn 1.400 m bắc qua lòng hồ Thủy điện Sơn La, giữ kỷ lục cây cầu có trụ cao nhất Việt Nam (98,6 m). Nơi diễn ra Lễ hội đua thuyền truyền thống Quỳnh Nhai vào mùng 10 tháng Giêng âm lịch.',
        en: "Spanning over 1,400m across the Son La Hydropower reservoir, it holds the record for Vietnam's tallest bridge pier at 98.6m. It hosts the traditional Quynh Nhai Boat Racing Festival every 10th day of Lunar January.",
      },
      audioScript: {
        vi: 'Cầu Pá Uôn bắc qua lòng hồ sông Đà tại huyện Quỳnh Nhai giữ kỷ lục Việt Nam với trụ cầu cao tới 98,6 mét. Vào mùng 10 tháng Giêng hàng năm, khu vực chân cầu sôi động với lễ hội đua thuyền truyền thống.',
        en: 'Crossing the Da River reservoir in Quynh Nhai, Pa Uon Bridge holds a national record with its 98.6-meter-tall pier. Every 10th day of the Lunar New Year, its waters host a vibrant traditional boat race.',
      },
      image: 'images/cau-pa-uon.jpg',
      videoUrl: '',
    },
    {
      id: 'canh-dong-muong-tac',
      category: 'danhthang',
      highlight: {
        vi: 'Lớn thứ 3 Tây Bắc • Mùa lúa chín: Tháng 5–6 & 9–10',
        en: '3rd Largest in Northwest • Harvest: May–Jun & Sep–Oct',
      },
      name: {
        vi: 'Cánh đồng Mường Tấc',
        en: 'Muong Tac Rice Field',
      },
      location: {
        vi: 'Trung tâm huyện Phù Yên, Sơn La',
        en: 'Central Phu Yen District, Son La',
      },
      summary: {
        vi: "Đứng thứ ba trong bốn vựa lúa lớn nhất Tây Bắc ('Nhất Thanh, nhì Lò, tam Than, tứ Tấc'), nổi tiếng với đặc sản gạo Mường Tấc dẻo thơm. Rực rỡ sắc vàng vào mùa gặt tháng 5–6 và tháng 9–10.",
        en: 'Ranking third among the four largest rice valleys in Northwest Vietnam, famous for its fragrant, sticky Muong Tac rice. The valley turns into a golden sea during harvests in May–June and September–October.',
      },
      audioScript: {
        vi: 'Cánh đồng Mường Tấc tại huyện Phù Yên là một trong tứ đại cánh đồng nổi tiếng của vùng Tây Bắc, nổi danh với hạt gạo trắng trong dẻo thơm và cảnh sắc mùa lúa chín vàng óng vào tháng 5 và tháng 9.',
        en: "Muong Tac Field in Phu Yen is one of Northwest Vietnam's four great rice valleys, renowned for its fragrant sticky rice and golden harvest landscapes in May and September.",
      },
      image: 'images/muong-tac.jpg',
      videoUrl: '',
    },
    {
      id: 'deo-pha-din',
      category: 'danhthang',
      highlight: {
        vi: 'Tứ đại đỉnh đèo (32 km, >1.600 m) • Mùa đẹp: Tháng 10 – 4',
        en: 'Four Great Passes (32km, >1,600m) • Best: Oct – Apr',
      },
      name: {
        vi: 'Đèo Pha Đin',
        en: 'Pha Din Pass',
      },
      location: {
        vi: 'Xã Phổng Lái, H. Thuận Châu (QL6)',
        en: 'Phong Lai Commune, Thuan Chau District (NH6)',
      },
      summary: {
        vi: "Một trong 'Tứ đại đỉnh đèo' miền Bắc, dài 32 km, cao trên 1.600 m. Tên tiếng Thái nghĩa là 'Trời và Đất'. Gắn với kỳ tích vận tải thồ hàng, kéo pháo trong Chiến dịch Điện Biên Phủ năm 1954.",
        en: "One of Northern Vietnam's 'Four Great Mountain Passes', stretching 32km at over 1,600m elevation. Meaning 'Heaven and Earth' in Thai, it played a legendary supply role during the 1954 Dien Bien Phu Campaign.",
      },
      audioScript: {
        vi: 'Đèo Pha Đin dài 32 ki-lô-mét nằm trên Quốc lộ 6, theo tiếng Thái có nghĩa là nơi giao thoa giữa Trời và Đất. Đây là một trong tứ đại đỉnh đèo hùng vĩ và là chứng nhân lịch sử của chiến dịch Điện Biên Phủ.',
        en: "Stretching 32 kilometers on National Highway 6, Pha Din means 'Heaven and Earth' in the Thai language. It is one of Northern Vietnam's four great mountain passes and a historic landmark of Dien Bien Phu.",
      },
      image: 'images/deo-pha-din.jpg',
      videoUrl: 'https://facebook.com',
    },
  ],
  ethnicGroups: [
    {
      id: 'dan-toc-thai',
      name: {
        vi: '1. Dân tộc Thái (Chiếm >54% dân số)',
        en: '1. Thai Ethnic Group (>54% Population)',
      },
      features: {
        vi: 'Gồm Thái Đen và Thái Trắng; ở nhà sàn (có khau cút); phụ nữ mặc áo cóm hàng khuy bạc, khăn piêu; nổi tiếng với nghệ thuật Xòe Thái và múa sạp.',
        en: "Includes Black and White Thai; live in stilt houses; women wear 'ao com' blouses with silver butterfly buttons and 'pieu' scarves; famous for Xoe dance and bamboo pole dance.",
      },
    },
    {
      id: 'dan-toc-kinh',
      name: {
        vi: '2. Dân tộc Kinh (Chiếm 18% dân số)',
        en: '2. Kinh Ethnic Group (18% Population)',
      },
      features: {
        vi: 'Đông thứ hai toàn tỉnh, tập trung ở đô thị, ven quốc lộ và các nông trường; đóng vai trò hạt nhân giao lưu văn hóa và phát triển kinh tế mới.',
        en: 'Second largest group, residing mainly in towns, along highways, and state farms; plays a key role in cultural exchange and economic development.',
      },
    },
    {
      id: 'dan-toc-mong',
      name: {
        vi: '3. Dân tộc Mông (Chiếm ~12% dân số)',
        en: '3. Hmong Ethnic Group (~12% Population)',
      },
      features: {
        vi: 'Gồm Mông Trắng, Mông Đen, Mông Đỏ; cư trú vùng núi cao; nhà trệt 3 gian; trang phục vải lanh thêu hoa văn rực rỡ; đặc sắc với tiếng khèn, đàn môi và Tết Độc lập.',
        en: 'Includes White, Black, and Red Hmong living in high mountains; ground-level wooden houses; vibrant linen attire; renowned for khene mouth-organ music and Independence Tet.',
      },
    },
    {
      id: 'dan-toc-muong',
      name: {
        vi: '4. Dân tộc Mường (Chiếm ~8,5% dân số)',
        en: '4. Muong Ethnic Group (~8.5% Population)',
      },
      features: {
        vi: 'Tập trung ở Phù Yên, Bắc Yên, Mộc Châu; ở nhà sàn 4 mái; váy dài thêu cạp tinh xảo; đặc sắc với văn hóa Cồng chiêng, Mo Mường và Hội xuống mùa.',
        en: 'Reside in Phu Yen, Bac Yen, Moc Chau; 4-roof stilt houses; long skirts with intricate waistbands; rich heritage of Gong music, Mo Muong epics, and seasonal festivals.',
      },
    },
    {
      id: 'dan-toc-dao',
      name: {
        vi: '5. Dân tộc Dao (Chiếm 2,5% dân số)',
        en: '5. Dao Ethnic Group (2.5% Population)',
      },
      features: {
        vi: 'Cư trú tại Mộc Châu, Yên Châu, Bắc Yên, Phù Yên; trang phục thêu sặc sỡ; nổi bật với nghi lễ Lập tịnh - Cấp sắc trưởng thành và điệu múa chuông.',
        en: 'Live in Moc Chau, Yen Chau, Bac Yen, Phu Yen; colorful embroidered attire; renowned for the Cap Sac coming-of-age ritual and traditional bell dance.',
      },
    },
    {
      id: 'dan-toc-kho-mu',
      name: {
        vi: '6. Dân tộc Khơ Mú',
        en: '6. Khmu Ethnic Group',
      },
      features: {
        vi: 'Nhóm ngôn ngữ Môn - Khơ Me; áo nữ đính hàng tiền bạc trước ngực; họ mang tên loài thú, chim, cây; nổi tiếng với vũ điệu tăng bu, au eo.',
        en: "Mon-Khmer language group; women's blouses adorned with silver coins; clan names after animals and plants; famous for Tang Bu and Au Eo folk dances.",
      },
    },
    {
      id: 'dan-toc-la-ha',
      name: {
        vi: '7. Dân tộc La Ha',
        en: '7. La Ha Ethnic Group',
      },
      features: {
        vi: 'Ngữ hệ Ka-đai, cư trú ở Thuận Châu, Mường La; giao thoa văn hóa sâu sắc với người Thái Đen; đặc trưng với điệu múa cung kiếm và múa tăng bu.',
        en: 'Kra-Dai language family in Thuan Chau and Muong La; closely intertwined with Black Thai culture; distinctive bow-and-sword and Tang Bu dances.',
      },
    },
    {
      id: 'dan-toc-xinh-mun',
      name: {
        vi: '8. Dân tộc Xinh Mun',
        en: '8. Xinh Mun Ethnic Group',
      },
      features: {
        vi: 'Sống dọc biên giới Việt - Lào (Yên Châu, Mai Sơn); rất giỏi nghề đan lát mây tre; ở nhà sàn mái hình mai rùa; có nghi lễ Mượng ma và hát đối đáp.',
        en: 'Live along the Vietnam-Laos border; skilled in bamboo and rattan weaving; turtle-shell roof stilt houses; known for Muong Ma rituals and antiphonal singing.',
      },
    },
    {
      id: 'dan-toc-khang',
      name: {
        vi: '9. Dân tộc Kháng',
        en: '9. Khang Ethnic Group',
      },
      features: {
        vi: 'Cư trú ở Mường La, Quỳnh Nhai, Thuận Châu; ở nhà sàn mái hình mai rùa ba gian hai chái; phụ nữ nhuộm răng đen, ăn trầu; tục thờ ma nhà.',
        en: 'Inhabit Muong La, Quynh Nhai, Thuan Chau; 3-compartment turtle-shell roof stilt houses; traditional betel chewing and house-spirit worship.',
      },
    },
    {
      id: 'dan-toc-lao',
      name: {
        vi: '10. Dân tộc Lào',
        en: '10. Lao Ethnic Group',
      },
      features: {
        vi: 'Nhóm Lào cạn ở Sông Mã, Sốp Cộp, Thuận Châu; giỏi làm gốm và dệt thổ cẩm; chịu ảnh hưởng Phật giáo; đặc sắc với Tết té nước Bun Pi May và múa Lăm Vông.',
        en: 'Dry Lao group in Song Ma, Sop Cop, Thuan Chau; skilled in pottery and brocade weaving; Buddhist influence; famous for Bun Pi May water festival and Lam Vong dance.',
      },
    },
    {
      id: 'dan-toc-tay',
      name: {
        vi: '11. Dân tộc Tày',
        en: '11. Tay Ethnic Group',
      },
      features: {
        vi: 'Sống ven suối, thung lũng thấp; trang phục vải chàm truyền thống; nổi bật với nghệ thuật Hát Then - Đàn Tính và lễ hội xuống đồng Lồng Tồng.',
        en: 'Live along streams and low valleys; traditional indigo attire; famous for Then singing with Tinh lute and the Long Tong field-going festival.',
      },
    },
    {
      id: 'dan-toc-hoa',
      name: {
        vi: '12. Dân tộc Hoa',
        en: '12. Hoa Ethnic Group',
      },
      features: {
        vi: 'Cư trú tại TP. Sơn La và các thị trấn, làm tiểu thương và ẩm thực; trang phục áo sường xám, áo tứ thân cài khuy vải; sôi nổi múa lân sư rồng dịp lễ Tết.',
        en: 'Reside in Son La City and towns, working in trade and cuisine; wear cheongsam and cloth-buttoned tunics; celebrate festivals with lion and dragon dances.',
      },
    },
  ],
  artsAndCuisine: [
    {
      id: 'mua-xoe-thai',
      type: 'art',
      name: {
        vi: 'Nghệ thuật Múa Xòe Thái (Di sản UNESCO 2021)',
        en: 'Thai Xoe Dance (UNESCO Heritage 2021)',
      },
      description: {
        vi: 'Bắt nguồn từ 6 điệu xòe cổ (xòe vòng, nâng khăn mời rượu, bổ bốn, tiến lùi, tung khăn, vòng tròn vỗ tay), biểu trưng cho tình đoàn kết cộng đồng và được UNESCO ghi danh Di sản văn hóa phi vật thể đại diện của nhân loại.',
        en: 'Originating from 6 ancient dances (circle dance, offering wine, four-way split, forward-backward, scarf tossing, clapping circle), symbolizing community solidarity and inscribed by UNESCO as Intangible Cultural Heritage.',
      },
      image: 'images/mua-xoe.jpg',
    },
    {
      id: 'mua-chuong-dao',
      type: 'art',
      name: {
        vi: 'Múa Chuông của dân tộc Dao',
        en: 'Bell Dance of the Dao People',
      },
      description: {
        vi: 'Điệu múa dân gian phổ biến nhất của người Dao, đặc biệt trong Lễ Cấp sắc. Người múa đứng vòng tròn, tay trái cầm que tre, tay phải lắc chuông đồng hòa cùng tiếng trống, chũm chọe.',
        en: 'The most popular folk dance of the Dao, especially during Cap Sac rituals. Dancers move in a circle holding a bamboo stick and ringing a small bronze bell to drums and cymbals.',
      },
      image: 'images/mua-chuong.jpg',
    },
    {
      id: 'mua-khen-mong',
      type: 'art',
      name: {
        vi: 'Múa Khèn của dân tộc Mông',
        en: 'Khene Dance of the Hmong People',
      },
      description: {
        vi: 'Cây khèn vừa là nhạc cụ vừa là đạo cụ múa độc đáo của đàn ông Mông với các động tác nhún nhảy, quay tại chỗ, vờn khèn, lăn mình điêu luyện trong các dịp lễ hội.',
        en: 'The bamboo khene serves as both musical instrument and dance prop for Hmong men, featuring agile leaps, spins, and ground rolls during traditional festivals.',
      },
      image: 'images/mua-khen.jpg',
    },
    {
      id: 'pa-pinh-top',
      type: 'cuisine',
      name: {
        vi: 'Pa Pỉnh Tộp (Cá nướng gập dân tộc Thái)',
        en: 'Pa Pinh Top (Thai Grilled Folded Fish)',
      },
      description: {
        vi: 'Cá suối (chép, rô) mổ dọc sống lưng, nhồi đầy rau thơm, sả, gừng, ớt và đặc biệt là hạt mắc khén, sau đó gập đôi kẹp thanh tre nướng trên than hồng.',
        en: "Stream fish split along the back, stuffed with herbs, lemongrass, ginger, chili, and signature 'mac khen' forest pepper, folded in bamboo clamps and grilled over charcoal.",
      },
      image: 'images/pa-pinh-top.jpg',
    },
    {
      id: 'thit-muoi-chua',
      type: 'cuisine',
      name: {
        vi: 'Thịt muối chua của người Dao',
        en: 'Dao Ethnic Sour Salted Pork',
      },
      description: {
        vi: 'Thịt lợn ba chỉ ướp muối tinh và bóp cơm nguội, xếp chặt trong chum đặt trên chậu tro bếp ủ kín từ 6 tháng đến 1 năm. Khi ăn có vị mặn chua hài hòa, bì giòn sần sật, ăn kèm lá lốt, lá chát.',
        en: 'Pork belly cured with salt and fermented cooked rice in sealed clay jars over wood ash for 6 to 12 months, offering a savory-tangy flavor and crunchy rind served with wild betel leaves.',
      },
      image: 'images/thit-muoi-chua.jpg',
    },
    {
      id: 'banh-giay-mong',
      type: 'cuisine',
      name: {
        vi: 'Bánh giầy (Dúa pả) của người Mông',
        en: 'Hmong Sticky Rice Cake (Dua Pa)',
      },
      description: {
        vi: 'Làm từ gạo nếp nương đồ chín, giã nhuyễn trong cối gỗ trắc và nặn tròn không nhân tượng trưng cho trời đất. Có thể ăn nóng, nướng hoặc rán phồng chấm mật ong rừng.',
        en: 'Made from steamed upland sticky rice pounded smooth in a rosewood mortar and shaped into plain round cakes symbolizing heaven and earth, best eaten grilled or fried with wild honey.',
      },
      image: 'images/banh-giay.jpg',
    },
  ],
};

/**
 * Curated web photographs downloaded from Wikimedia Commons (verified visually)
 * paired with crisp highland photography covering all 29/29 entries.
 */
export const ENTRY_IMAGE_MAP: Record<string, string> = {
  // Di tích lịch sử (5/5)
  'nha-tu-son-la': '/images/web/nha-tu-son-la.jpg',
  'rung-ban-nhot': '/images/web/rung-ban-nhot.jpg',
  'van-bia-que-lam': '/src/assets/images/van_bia_que_lam_1797780254807.jpg',
  'dinh-chu': '/assets/aistudio/ngay_22_6_le_cung_com_moi_duoc_to_chuc_tai_dinh_chu_ban_chieng_ha_xa_quang_huy_huyen_phu_yen_son_la_50c730f5.jpg',
  'nga-ba-co-noi': '/images/web/nga-ba-co-noi.jpg',

  // Danh thắng thiên nhiên (6/6)
  'dinh-ta-xua': '/images/web/dinh-ta-xua.jpg',
  'doi-che-trai-tim': '/images/web/doi-che-trai-tim.jpg',
  'thac-dai-yem': '/images/web/thac-dai-yem.jpg',
  'cau-pa-uon': '/images/web/cau-pa-uon.jpg',
  'canh-dong-muong-tac': '/images/web/canh-dong-muong-tac.jpg',
  'deo-pha-din': '/src/assets/images/deo_pha_din_1797774778015.jpg',

  // 12 Dân tộc (12/12)
  'dan-toc-thai': '/src/assets/images/dan_toc_thai_1797775344933.jpg',
  'dan-toc-kinh': '/images/web/dan-toc-kinh.jpg',
  'dan-toc-mong': '/images/web/dan-toc-mong.jpg',
  'dan-toc-muong': '/images/web/dan-toc-muong.jpg',
  'dan-toc-dao': '/images/web/dan-toc-dao.jpg',
  'dan-toc-kho-mu': '/images/web/dan-toc-kho-mu.jpg',
  'dan-toc-la-ha': '/src/assets/images/dan_toc_la_ha_1797780257142.jpg',
  'dan-toc-xinh-mun': '/src/assets/images/dan_toc_xinh_mun_1797780257613.jpg',
  'dan-toc-khang': '/src/assets/images/dan_toc_khang_1797780257917.jpg',
  'dan-toc-lao': '/images/web/dan-toc-lao.jpg',
  'dan-toc-tay': '/images/web/dan-toc-tay.jpg',
  'dan-toc-hoa': '/src/assets/images/dan_toc_hoa_son_la_1797781437206.jpg',

  // Nghệ thuật & Ẩm thực (6/6)
  'mua-xoe-thai': '/src/assets/images/mua_xoe_thai_1797774779262.jpg',
  'mua-chuong-dao': '/src/assets/images/mua_chuong_dao_1797780259159.jpg',
  'mua-khen-mong': '/src/assets/images/mua_khen_mong_1797775345605.jpg',
  'pa-pinh-top': '/images/web/pa-pinh-top.jpg',
  'thit-muoi-chua': '/src/assets/images/thit_muoi_chua_dao_1797780259194.jpg',
  'banh-giay-mong': '/images/web/banh-giay-mong.jpg',
};

/** Portrait photos framed with object-top so heads and faces are never cropped */
export const PORTRAIT_IMAGE_IDS = new Set([
  'dan-toc-thai',
  'dan-toc-kinh',
  'dan-toc-mong',
  'dan-toc-muong',
  'dan-toc-dao',
  'dan-toc-kho-mu',
  'dan-toc-la-ha',
  'dan-toc-xinh-mun',
  'dan-toc-khang',
  'dan-toc-lao',
  'dan-toc-tay',
  'dan-toc-hoa',
  'nga-ba-co-noi',
  'mua-chuong-dao',
  'mua-khen-mong',
]);

/** Source attribution shown quietly inside the detail view for web-sourced photos */
export const IMAGE_SOURCE_CREDITS: Record<string, string> = {
  'nha-tu-son-la': 'Wikimedia Commons · Nhatusonla.jpg',
  'rung-ban-nhot': 'Wikimedia Commons · Rung suong mu Phia Oac.JPG',
  'dinh-chu': 'VOV · Đình Chu, bản Chiềng Hạ, xã Quang Huy, Phù Yên',
  'nga-ba-co-noi': 'Wikimedia Commons · Tượng đài Chiến thắng Điện Biên Phủ (tư liệu 1954)',
  'dinh-ta-xua': 'Wikimedia Commons · Sống lưng khủng long Tà Xùa.jpg',
  'doi-che-trai-tim': 'Wikimedia Commons · Chemocchau.jpg',
  'thac-dai-yem': 'Wikimedia Commons · Thacdaiyem.jpg',
  'cau-pa-uon': 'Wikimedia Commons · Cầu Pá Uôn, Sơn La Province.jpg',
  'canh-dong-muong-tac': 'Wikimedia Commons · Ruộng bậc thang Tây Bắc (Bản Phùng)',
  'dan-toc-kinh': 'Wikimedia Commons · Áo dài Việt Nam',
  'dan-toc-mong': 'Wikimedia Commons · Flower Hmong women, Vietnam',
  'dan-toc-muong': 'Wikimedia Commons · Muong people, Hoa Binh',
  'dan-toc-dao': 'Wikimedia Commons · Zao women, Vietnam',
  'dan-toc-kho-mu': 'Wikimedia Commons · Khmu ethnic people',
  'dan-toc-lao': 'Wikimedia Commons · Trang phục phụ nữ Lào ở Lai Châu',
  'dan-toc-tay': 'Wikimedia Commons · Tay Women.jpg',
  'pa-pinh-top': 'Wikimedia Commons · Cá nướng Tây Bắc Pa pỉnh tộp',
  'banh-giay-mong': 'Wikimedia Commons · Bánh giầy truyền thống',
};

export type SelectedEntry =
  | { tab: 'ditich'; item: HistoricalSite }
  | { tab: 'danhthang'; item: ScenicSpot }
  | { tab: 'dantoc'; item: EthnicGroup }
  | { tab: 'nghethuat'; item: ArtOrCuisineItem };

export function findEntryById(id: string): SelectedEntry | null {
  const normalized = id.trim().toLowerCase();

  const site = sonLaData.historicalSites.find((i) => i.id === normalized);
  if (site) return { tab: 'ditich', item: site };

  const spot = sonLaData.scenicSpots.find((i) => i.id === normalized);
  if (spot) return { tab: 'danhthang', item: spot };

  const ethnic = sonLaData.ethnicGroups.find((i) => i.id === normalized);
  if (ethnic) return { tab: 'dantoc', item: ethnic };

  const artOrCuisine = sonLaData.artsAndCuisine.find((i) => i.id === normalized);
  if (artOrCuisine) return { tab: 'nghethuat', item: artOrCuisine };

  return null;
}

export function normalizeTabParam(raw: string | null): TabKey | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'ditich' || v === 'di-tich' || v === 'history' || v === 'historical') return 'ditich';
  if (v === 'danhthang' || v === 'danh-thang' || v === 'scenic' || v === 'landscape') return 'danhthang';
  if (v === 'dantoc' || v === 'dan-toc' || v === 'ethnic' || v === 'people') return 'dantoc';
  if (v === 'nghethuat' || v === 'nghe-thuat' || v === 'art' || v === 'arts' || v === 'cuisine') return 'nghethuat';
  return null;
}

/** Splits "1. Dân tộc Thái (Chiếm >54% dân số)" into clean editorial parts */
export function parseEthnicName(fullName: string): {
  index: string;
  label: string;
  share: string | null;
} {
  const match = fullName.match(/^(\d+)\.\s*([^(]+?)(?:\s*\(([^)]+)\))?$/);
  if (!match) {
    return { index: '—', label: fullName, share: null };
  }
  return {
    index: match[1].padStart(2, '0'),
    label: match[2].trim(),
    share: match[3] ? match[3].trim() : null,
  };
}

/**
 * Returns the rich, museum-grade storytelling narration script for each entry
 * (falling back to structured dataset fields if an ID is ever unmapped).
 */
export function buildFullNarrationScript(entry: SelectedEntry, lang: Language): string {
  const rich = RICH_NARRATIONS[entry.item.id];
  if (rich?.[lang]) {
    return rich[lang];
  }

  if (entry.tab === 'ditich') {
    const s = entry.item;
    if (lang === 'vi') {
      return `${s.name.vi}. Xếp hạng: ${s.rank.vi}. Địa điểm: ${s.location.vi}. ${s.summary.vi}`;
    }
    return `${s.name.en}. Classification: ${s.rank.en}. Location: ${s.location.en}. ${s.summary.en}`;
  }

  if (entry.tab === 'danhthang') {
    const s = entry.item;
    const cleanHighlight = s.highlight[lang].replace(/\s*•\s*/g, ', ');
    if (lang === 'vi') {
      return `${s.name.vi}. Điểm nổi bật: ${cleanHighlight}. Địa điểm: ${s.location.vi}. ${s.summary.vi}`;
    }
    return `${s.name.en}. Highlights: ${cleanHighlight}. Location: ${s.location.en}. ${s.summary.en}`;
  }

  if (entry.tab === 'dantoc') {
    const parsed = parseEthnicName(entry.item.name[lang]);
    if (lang === 'vi') {
      const sharePart = parsed.share ? `, ${parsed.share.toLowerCase()}` : '';
      return `${parsed.label}${sharePart} tại tỉnh Sơn La. Đặc trưng văn hóa: ${entry.item.features.vi}`;
    }
    const sharePart = parsed.share ? `, ${parsed.share}` : '';
    return `${parsed.label}${sharePart} in Son La Province. Cultural features: ${entry.item.features.en}`;
  }

  const a = entry.item;
  if (lang === 'vi') {
    const kind = a.type === 'art' ? 'Nghệ thuật dân gian' : 'Ẩm thực bản địa';
    return `${kind}: ${a.name.vi}. ${a.description.vi}`;
  }
  const kind = a.type === 'art' ? 'Traditional Art' : 'Local Cuisine';
  return `${kind}: ${a.name.en}. ${a.description.en}`;
}

