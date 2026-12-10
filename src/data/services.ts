import { DomainData } from '@/types';
import { COMPANY_LOGOS } from '@/utils/companyBrandAssets';

export const SERVICES_INTRO = {
  title: 'Lĩnh Vực & Dịch Vụ Chuyên Sâu',
  subtitle: 'Hệ sinh thái giải pháp quản trị vận hành và trải nghiệm khách hàng đa ngành',
  quote: 'Kiến tạo trải nghiệm dịch vụ xuất sắc bằng sự tận tâm và công nghệ',
  description:
    'Hơn 22 năm kinh nghiệm điều hành thực chiến tại các tập đoàn hàng đầu trong 6 lĩnh vực trọng điểm: Viễn thông di động, Thương mại điện tử, Tài chính bảo hiểm, Thể thao điện tử, Thanh toán điện tử và Xây dựng hệ thống.',
};

export const DOMAINS_INTRO = SERVICES_INTRO;

export const SERVICES_DATA: DomainData[] = [
  {
    id: '01',
    serviceCode: '6.1',
    title: 'Dịch vụ Viễn thông',
    titleEn: 'Telecommunications & Contact Center Operations',
    subtitle: 'Quản lý tổng đài, vận hành trung tâm CSKH, xử lý sự cố và chuẩn hóa quy trình phục vụ khách hàng 24/7.',
    subtitleEn: 'Call center management, 24/7 contact center operations, incident resolution, and customer service standardization.',
    statusBadge: 'Đạt chuẩn SLA',
    statusBadgeEn: 'SLA Verified',
    coreCompetency:
      'Quản lý tổng đài, vận hành trung tâm CSKH, xử lý sự cố và chuẩn hóa quy trình phục vụ khách hàng 24/7.',
    experienceAndScale:
      'Hơn 10 năm trực tiếp kiến thiết và điều hành hệ thống tổng đài viễn thông di động và viễn thông quốc tế; xây dựng văn hóa phục vụ chuẩn mực tập đoàn và phát triển đội ngũ quản lý ca kíp tuyến đầu.',
    operationalCapabilityLabel: 'Năng lực vận hành',
    operationalCapability:
      'Tổ chức mô hình Contact Center đa điểm, tối ưu phân bổ nguồn lực theo dự báo lưu lượng (WFM) và duy trì độ sẵn sàng hệ thống liên tục.',
    keyResultsSummary:
      'Chuẩn hóa toàn diện quy trình tiếp nhận – xử lý sự cố, nâng cao năng lực giải quyết ngay từ tuyến đầu và ổn định đội ngũ nhân sự gắn bó dài hạn.',
    valueDelivered:
      'Chuẩn hóa toàn diện quy trình tiếp nhận – xử lý sự cố, nâng cao năng lực giải quyết ngay từ tuyến đầu và ổn định đội ngũ nhân sự gắn bó dài hạn.',
    techAndSystemsSummary:
      'Avaya Call Center, AICC System, Smart IVR, CRM Telecom, QA Call Scoring và SOP Matrix.',
    techStack: ['Avaya Call Center', 'AICC System', 'Smart IVR', 'CRM Telecom', 'QA Call Scoring', 'SOP Matrix'],
    typicalRolesLine:
      'Trưởng phòng Chăm sóc Khách hàng | Giám sát Vận hành Contact Center | Quản trị Dịch vụ Viễn thông.',
    typicalEntitiesLabel: 'Doanh nghiệp tiêu biểu',
    typicalEntitiesLine: 'MobiFone, Viễn Liên V247, LBC, HTVC.',
    ecosystemNote: 'Vận hành thực chiến mạng viễn thông di động, truyền hình cáp và viễn thông quốc tế.',
    professionalMessage:
      'Quản lý tổng đài, vận hành trung tâm CSKH, xử lý sự cố và chuẩn hóa quy trình phục vụ khách hàng 24/7.',
    tag: 'Dịch vụ Viễn thông',
    desc: 'Quản lý tổng đài, vận hành trung tâm CSKH, xử lý sự cố và chuẩn hóa quy trình phục vụ khách hàng 24/7.',
    descEn: 'Call center management, 24/7 contact center operations, incident resolution, and customer service standardization.',
    color: 'cyan',
    icon: 'tower',
    customIllustrationUrl: 'https://i.postimg.cc/05cJC8p7/Vien-thong-di-dong.webp',
    metrics: [
      { label: 'SLA tiếp nhận cuộc gọi', value: '> 98%' },
      { label: 'CSAT', value: '96,5%' },
      { label: 'Chi phí xử lý khiếu nại cước', value: 'Giảm 20%' },
      { label: 'Tỷ lệ nghỉ việc', value: '< 3%' },
    ],
    experienceItems: [
      'Hơn 10 năm kinh nghiệm quản trị và vận hành chuyên sâu trong ngành viễn thông di động và viễn thông quốc tế.',
      'Thiết lập và chuẩn hóa hệ thống đánh giá chất lượng chuẩn COPC, quản lý ca kíp phức tạp 24/7/365.',
      'Xây dựng quy trình giải quyết khiếu nại cước quốc tế, sự cố tín hiệu truyền hình/Internet và giữ chân khách hàng.',
      'Đào tạo tác phong tư vấn chuyên nghiệp và phát triển đội ngũ giám sát viên tuyến đầu.',
    ],
    scaleAndScope: [
      { icon: 'users', label: 'Quy mô nhân sự', content: '50 – 130+ chuyên viên tổng đài và giám sát viên theo ca.' },
      { icon: 'activity', label: 'Sản lượng giao dịch', content: 'Trên 100.000 cuộc gọi và yêu cầu hỗ trợ mỗi tháng.' },
      { icon: 'shield', label: 'Chế độ vận hành', content: 'Hệ thống trực chiến liên tục 24/7/365 không gián đoạn.' },
      { icon: 'globe', label: 'Phạm vi thị trường', content: 'Khách hàng toàn quốc và cộng đồng kiều bào quốc tế (Mỹ, Canada).' },
    ],
    operationalChallenges: [
      'Điều phối lưu lượng cuộc gọi tăng đột biến vào khung giờ cao điểm.',
      'Giám sát chất lượng kết nối thoại và truyền dẫn tín hiệu đa quốc gia.',
      'Xử lý khiếu nại, đối soát và giải quyết tranh chấp cước viễn thông.',
      'Đảm bảo định biên ca kíp và duy trì dịch vụ thông suốt 24/7/365.',
    ],
    techSolutions: [
      { name: 'Avaya Call Center & AICC System', desc: 'Hệ thống tiếp nhận, phân phối cuộc gọi ACD và quản trị Contact Center tập trung.' },
      { name: 'Smart IVR & CRM Telecom', desc: 'Phân luồng tự động theo nhu cầu thuê bao và đồng bộ lịch sử tương tác đa kênh.' },
      { name: 'QA Call Scoring & Real-time Dashboard', desc: 'Chấm điểm chất lượng cuộc gọi định kỳ và giám sát SLA theo thời gian thực.' },
    ],
    operationalResults: [
      { indicator: 'SLA tiếp nhận cuộc gọi', outcome: 'Trên 98%' },
      { indicator: 'Chỉ số hài lòng (CSAT)', outcome: 'Đạt 96,5%' },
      { indicator: 'Chi phí xử lý khiếu nại cước', outcome: 'Giảm 20%' },
      { indicator: 'Kiểm soát tỷ lệ nghỉ việc', outcome: 'Dưới 3%' },
    ],
    summaryNote:
      'Chuẩn hóa toàn diện quy trình tiếp nhận – xử lý sự cố, nâng cao năng lực giải quyết ngay từ tuyến đầu và ổn định đội ngũ nhân sự gắn bó dài hạn.',
    rolesHeld: [
      'Trưởng phòng Chăm sóc Khách hàng',
      'Giám sát Vận hành Contact Center',
      'Quản trị Dịch vụ Viễn thông',
    ],
    details: [
      'Quản trị Contact Center, vận hành dịch vụ viễn thông 24/7 và kiểm soát chất lượng kết nối thoại.',
      'Điều hành 50–130+ nhân sự, xử lý trên 100.000 cuộc gọi/tháng cho thị trường trong nước và quốc tế.',
      'Chuẩn hóa quy trình COPC, nâng cao năng lực giải quyết từ tuyến đầu và giữ chân nhân sự cốt cán.',
    ],
    companies: ['MobiFone', 'Viễn Liên V247', 'LBC', 'HTVC'],
    companyLogos: [
      {
        name: 'MobiFone',
        logo: COMPANY_LOGOS.mobifone,
        fallbackLogo: COMPANY_LOGOS.mobifone,
        url: 'https://www.mobifone.vn',
      },
      {
        name: 'Viễn Liên V247',
        logo: COMPANY_LOGOS.v247,
        fallbackLogo: COMPANY_LOGOS.v247,
        url: 'https://v247.com',
      },
      {
        name: 'LBC',
        logo: COMPANY_LOGOS.lbc,
        fallbackLogo: COMPANY_LOGOS.lbc,
        url: 'https://www.htvc.com.vn',
      },
      {
        name: 'HTVC',
        logo: COMPANY_LOGOS.htvc,
        fallbackLogo: COMPANY_LOGOS.htvc,
        url: 'https://www.htvc.com.vn',
      },
    ],
    tools: ['Tiêu chuẩn COPC', 'WFM Forecasting', 'QA Call Calibration', 'SLA Matrix 24/7', 'SOP Khiếu nại Cước', 'Retention Playbook'],
  },
  {
    id: '02',
    serviceCode: '6.2',
    title: 'Thương mại Điện tử',
    titleEn: 'E-Commerce & Omnichannel Operations',
    subtitle: 'Quản trị trải nghiệm đa kênh, hỗ trợ người mua và người bán, tối ưu hành trình khách hàng và chất lượng dịch vụ.',
    subtitleEn: 'Omnichannel experience management, buyer and seller support, customer journey and service quality optimization.',
    statusBadge: 'Omnichannel 24/7',
    statusBadgeEn: 'Omnichannel 24/7',
    coreCompetency:
      'Quản trị trải nghiệm đa kênh, hỗ trợ người mua và người bán, tối ưu hành trình khách hàng và chất lượng dịch vụ.',
    experienceAndScale:
      'Trực tiếp điều hành trung tâm CSKH đa kênh và bộ phận kiểm soát gian lận thương mại điện tử; xây dựng kịch bản ứng phó lưu lượng đột biến trong các kỳ chiến dịch Mega-Sale.',
    operationalCapabilityLabel: 'Năng lực vận hành',
    operationalCapability:
      'Đồng bộ hóa trải nghiệm xuyên suốt hành trình mua sắm, kết nối dữ liệu thời gian thực giữa sàn thương mại, nhà bán hàng và đối tác hậu cần.',
    keyResultsSummary:
      'Tối ưu hóa luồng phân loại hội thoại tự động, rút ngắn thời gian giải quyết tranh chấp hoàn tiền và nâng cao hiệu quả chi phí trên mỗi đơn hàng.',
    valueDelivered:
      'Tối ưu hóa luồng phân loại hội thoại tự động, rút ngắn thời gian giải quyết tranh chấp hoàn tiền và nâng cao hiệu quả chi phí trên mỗi đơn hàng.',
    techAndSystemsSummary:
      'Zendesk Omnichannel, Shopee Admin CRM, Live Chat Auto-Router, Chatbot phân loại tự động và Power BI Dashboard.',
    techStack: ['Zendesk Omnichannel', 'Shopee Admin CRM', 'Live Chat Auto-Router', 'AI Chatbot', 'Power BI Dashboard'],
    typicalRolesLine:
      'Customer Service Operations Manager | Quản trị Vận hành CSKH & Fraud.',
    typicalEntitiesLabel: 'Doanh nghiệp tiêu biểu',
    typicalEntitiesLine: 'Shopee, ShopeePay, Finviet.',
    ecosystemNote: 'Hệ sinh thái sàn thương mại điện tử, nền tảng phân phối FMCG và thanh toán tiêu dùng.',
    professionalMessage:
      'Quản trị trải nghiệm đa kênh, hỗ trợ người mua và người bán, tối ưu hành trình khách hàng và chất lượng dịch vụ.',
    tag: 'Thương mại Điện tử',
    desc: 'Quản trị trải nghiệm đa kênh, hỗ trợ người mua và người bán, tối ưu hành trình khách hàng và chất lượng dịch vụ.',
    descEn: 'Omnichannel experience management, buyer and seller support, customer journey and service quality optimization.',
    color: 'orange',
    icon: 'shopping-cart',
    customIllustrationUrl: 'https://i.postimg.cc/FFDJx9jD/Thuong-mai-dien-tu.webp',
    metrics: [
      { label: 'Thời gian chờ Chat', value: 'Dưới 30 giây' },
      { label: 'CSAT', value: '88% → 96,5%' },
      { label: 'Tỷ lệ hủy đơn do chậm hỗ trợ', value: 'Giảm 30%' },
      { label: 'Chi phí phục vụ (Cost-to-Serve)', value: 'Tiết kiệm 25%' },
    ],
    experienceItems: [
      'Quản trị vận hành dịch vụ khách hàng đa kênh (Chat, Voice, Email, Social) và đội ngũ kiểm soát rủi ro giao dịch.',
      'Tổ chức lực lượng phản ứng nhanh đáp ứng sản lượng tăng gấp nhiều lần trong các kỳ Mega-Sale (9.9, 11.11, 12.12).',
      'Chuẩn hóa chính sách bảo vệ người mua – người bán và quy trình đối soát vận chuyển.',
    ],
    scaleAndScope: [
      { icon: 'users', label: 'Đội ngũ vận hành', content: 'Trên 100 nhân sự CSKH đa kênh và chuyên viên kiểm soát Fraud.' },
      { icon: 'globe', label: 'Hệ sinh thái phục vụ', content: 'Hàng triệu người mua, nhà bán hàng (Sellers) và đối tác 3PL.' },
      { icon: 'zap', label: 'Năng lực cao điểm', content: 'Mở rộng linh hoạt công suất xử lý trong các chiến dịch Mega-Sale.' },
      { icon: 'message-circle', label: 'Kênh tương tác', content: 'Tích hợp hợp nhất In-App Live Chat, Hotline, Email và Mạng xã hội.' },
    ],
    operationalChallenges: [
      'Điều phối dịch vụ ba bên giữa Người mua – Người bán – Đơn vị vận chuyển.',
      'Xử lý tranh chấp đơn hàng, hoàn trả hàng hóa và đối soát thanh toán.',
      'Phát hiện và ngăn chặn gian lận khuyến mãi, trục lợi voucher và đơn hàng ảo.',
      'Duy trì tốc độ phản hồi tức thì trên kênh Live Chat giờ cao điểm.',
    ],
    techSolutions: [
      { name: 'Zendesk Omnichannel & Shopee Admin CRM', desc: 'Quản trị tương tác đa kênh hợp nhất và truy xuất trạng thái đơn hàng tức thì.' },
      { name: 'Live Chat Auto-Router & AI Intent Bot', desc: 'Tự động nhận diện ý định khách hàng và phân phối hội thoại theo kỹ năng chuyên viên.' },
      { name: 'Power BI Real-time Operations', desc: 'Giám sát trực quan sản lượng backlog, SLA từng kênh và cảnh báo ngưỡng quá tải.' },
    ],
    operationalResults: [
      { indicator: 'Thời gian chờ Chat', outcome: 'Dưới 30 giây' },
      { indicator: 'Chỉ số hài lòng (CSAT)', outcome: 'Tăng từ 88% lên 96,5%' },
      { indicator: 'Tỷ lệ hủy đơn do chậm hỗ trợ', outcome: 'Giảm 30%' },
      { indicator: 'Chi phí phục vụ khách hàng (Cost-to-Serve)', outcome: 'Tiết kiệm 25%' },
    ],
    summaryNote:
      'Tối ưu hóa luồng phân loại hội thoại tự động, rút ngắn thời gian giải quyết tranh chấp hoàn tiền và nâng cao hiệu quả chi phí trên mỗi đơn hàng.',
    rolesHeld: [
      'Customer Service Operations Manager',
      'Quản trị Vận hành CSKH & Kiểm soát Gian lận (Fraud)',
    ],
    details: [
      'Quản trị dịch vụ đa kênh, trải nghiệm mua sắm trực tuyến và kiểm soát rủi ro giao dịch.',
      'Điều hành đội ngũ trên 100 nhân sự CSKH & Fraud, đáp ứng các chiến dịch Mega-Sale quy mô lớn.',
      'Tối ưu luồng hội thoại tự động, giải quyết nhanh tranh chấp đơn hàng và tối ưu Cost-to-Serve.',
    ],
    companies: ['Shopee', 'Finviet'],
    companyLogos: [
      {
        name: 'Shopee',
        logo: COMPANY_LOGOS.shopee,
        fallbackLogo: COMPANY_LOGOS.shopee,
        url: 'https://shopee.vn',
      },
      {
        name: 'ShopeePay',
        logo: COMPANY_LOGOS.shopeepay,
        fallbackLogo: COMPANY_LOGOS.shopeepay,
        url: 'https://shopeepay.vn',
      },
      {
        name: 'Finviet',
        logo: COMPANY_LOGOS.finviet,
        fallbackLogo: COMPANY_LOGOS.finviet,
        url: 'https://finviet.com.vn',
      },
    ],
    tools: ['Mega-Sale WFM Plan', 'Dispute Resolution Matrix', 'Promo Fraud Rulebook', 'Seller SLA Governance', 'Omnichannel QA Rubric'],
  },
  {
    id: '04',
    serviceCode: '6.3',
    title: 'Thể thao Điện tử',
    titleEn: 'Gaming & eSports Customer Support Operations',
    subtitle: 'Vận hành hệ thống hỗ trợ game thủ, quản lý cộng đồng, xử lý gian lận và phát triển dịch vụ cho nền tảng game trực tuyến.',
    subtitleEn: 'Gaming support operations, community management, fraud prevention, and online game service development.',
    statusBadge: 'eSports Live 24/7',
    statusBadgeEn: 'eSports Live 24/7',
    coreCompetency:
      'Vận hành hệ thống hỗ trợ game thủ, quản lý cộng đồng, xử lý gian lận và phát triển dịch vụ cho nền tảng game trực tuyến.',
    experienceAndScale:
      'Kiến tạo và dẫn dắt khối vận hành hỗ trợ game thủ, chăm sóc phòng máy GCafe và bảo vệ an toàn tài khoản cho các tựa game eSports hàng đầu Việt Nam.',
    operationalCapabilityLabel: 'Năng lực vận hành',
    operationalCapability:
      'Vận hành hệ thống hỗ trợ tốc độ cao theo thời gian thực, kết hợp quản trị tâm lý cộng đồng game thủ và bảo mật tài sản số.',
    keyResultsSummary:
      'Xây dựng lá chắn bảo vệ tài khoản người chơi, củng cố niềm tin cộng đồng và gia tăng tỷ lệ gắn bó cũng như giá trị vòng đời game thủ (Retention & LTV).',
    valueDelivered:
      'Xây dựng lá chắn bảo vệ tài khoản người chơi, củng cố niềm tin cộng đồng và gia tăng tỷ lệ gắn bó cũng như giá trị vòng đời game thủ (Retention & LTV).',
    techAndSystemsSummary:
      'Garena Customer Desk, công cụ quản lý GCafe, AI Ticket Classifier và hệ thống đào tạo trực tuyến CS Academy LMS.',
    techStack: ['Garena Customer Desk', 'GCafe Tools', 'AI Ticket Classifier', 'CS Academy LMS'],
    typicalRolesLine:
      'Head of Game Customer Support & Operations | Quản trị Game Support, CSKH và Fraud.',
    typicalEntitiesLabel: 'Đơn vị, sản phẩm tiêu biểu',
    typicalEntitiesLine: 'Garena, VED, GCafe, Liên Quân Mobile, Liên Minh Huyền Thoại.',
    ecosystemNote: 'Các tựa game eSports tiêu biểu: Liên Quân Mobile, Liên Minh Huyền Thoại, FIFA Online & hệ thống GCafe.',
    professionalMessage:
      'Vận hành hệ thống hỗ trợ game thủ, quản lý cộng đồng, xử lý gian lận và phát triển dịch vụ cho nền tảng game trực tuyến.',
    tag: 'Thể thao Điện tử',
    desc: 'Vận hành hệ thống hỗ trợ game thủ, quản lý cộng đồng, xử lý gian lận và phát triển dịch vụ cho nền tảng game trực tuyến.',
    descEn: 'Gaming support operations, community management, fraud prevention, and online game service development.',
    color: 'indigo',
    icon: 'game',
    customIllustrationUrl: 'https://i.postimg.cc/cC4tNjNr/The-thao-dien-tu.webp',
    metrics: [
      { label: 'Phản hồi ban đầu Ticket/Chat', value: 'Dưới 30 giây' },
      { label: 'CSAT', value: 'Đạt 96%' },
      { label: 'Yêu cầu hỗ trợ', value: '> 50.000/ngày' },
      { label: 'Quy mô nhân sự', value: 'Khoảng 130 nhân sự' },
    ],
    experienceItems: [
      'Quản trị toàn diện Game Support, cộng đồng người chơi, an toàn tài khoản và dịch vụ phòng máy trên toàn quốc.',
      'Điều phối chiến dịch hỗ trợ trực tiếp cho các giải đấu eSports quốc gia và quốc tế cũng như các bản cập nhật lớn.',
      'Chuẩn hóa chương trình đào tạo nghiệp vụ Game Master và chuyên viên hỗ trợ kỹ thuật.',
    ],
    scaleAndScope: [
      { icon: 'users', label: 'Quy mô tổ chức', content: 'Khoảng 130 nhân sự (hơn 80 chuyên viên Game Support, CSKH & Fraud).' },
      { icon: 'zap', label: 'Công suất xử lý', content: 'Trên 50.000 ticket và phiên hỗ trợ trực tuyến mỗi ngày.' },
      { icon: 'globe', label: 'Phạm vi cộng đồng', content: 'Hàng chục triệu tài khoản game thủ và mạng lưới phòng máy GCafe toàn quốc.' },
      { icon: 'clock', label: 'Chế độ trực chiến', content: 'Theo sát lịch cập nhật máy chủ, sự kiện In-game và giải đấu eSports 24/7.' },
    ],
    operationalChallenges: [
      'Khắc phục sự cố tài khoản, khôi phục vật phẩm ảo và đối soát giao dịch nạp thẻ.',
      'Kiểm soát gian lận in-game, chống xâm nhập trái phép và xử lý hành vi độc hại.',
      'Ứng phó lưu lượng ticket tăng vọt khi ra mắt mùa giải mới, sự kiện lớn và giải đấu.',
    ],
    techSolutions: [
      { name: 'Garena Customer Desk & GCafe Management', desc: 'Nền tảng CRM chuyên biệt xử lý yêu cầu người chơi và quản trị kỹ thuật phòng máy.' },
      { name: 'AI Ticket Classifier & Auto-Triage', desc: 'Tự động phân loại mức độ khẩn cấp và định tuyến ticket theo từng tựa game.' },
      { name: 'CS Academy LMS', desc: 'Hệ thống đào tạo trực tuyến cập nhật kiến thức bản vá (Patch Notes) và nghiệp vụ hỗ trợ.' },
    ],
    operationalResults: [
      { indicator: 'Thời gian phản hồi ban đầu Ticket/Chat', outcome: 'Dưới 30 giây' },
      { indicator: 'Chỉ số hài lòng (CSAT)', outcome: 'Đạt 96%' },
      { indicator: 'Sản lượng yêu cầu hỗ trợ', outcome: 'Trên 50.000/ngày' },
      { indicator: 'Tác động kinh doanh', outcome: 'Bảo vệ tài sản số, nâng cao Retention & LTV' },
    ],
    summaryNote:
      'Xây dựng lá chắn bảo vệ tài khoản người chơi, củng cố niềm tin cộng đồng và gia tăng tỷ lệ gắn bó cũng như giá trị vòng đời game thủ (Retention & LTV).',
    rolesHeld: [
      'Head of Game Customer Support & Operations',
      'Quản trị Game Support, CSKH & Phòng chống Gian lận',
    ],
    details: [
      'Quản trị Game Support, cộng đồng người chơi, an toàn tài khoản và vận hành dịch vụ quy mô lớn.',
      'Lãnh đạo ~130 nhân sự, xử lý trên 50.000 yêu cầu hỗ trợ mỗi ngày cho hệ sinh thái eSports.',
      'Bảo vệ tài sản số của người chơi, nâng cao sự gắn kết cộng đồng và chỉ số Retention/LTV.',
    ],
    companies: ['Garena', 'VED', 'GCafe'],
    companyLogos: [
      {
        name: 'Garena',
        logo: COMPANY_LOGOS.garena,
        fallbackLogo: COMPANY_LOGOS.garena,
        url: 'https://www.garena.vn',
      },
      {
        name: 'VED',
        logo: COMPANY_LOGOS.ved,
        fallbackLogo: COMPANY_LOGOS.ved,
        url: 'https://www.garena.vn',
      },
      {
        name: 'GCafe',
        logo: COMPANY_LOGOS.gcafe,
        fallbackLogo: COMPANY_LOGOS.gcafe,
        url: 'https://gcafe.vn',
      },
    ],
    tools: ['Account Recovery SOP', 'Anti-Cheat Escalation', 'Tournament Ops Protocol', 'VIP Player Care', 'Community Sentiment Loop'],
  },
  {
    id: '03',
    serviceCode: '6.4',
    title: 'Tài chính & Bảo hiểm',
    titleEn: 'Insurance & Financial Quality Management',
    subtitle: 'Quản trị dịch vụ tài chính, bảo hiểm; kiểm soát chất lượng, chuẩn hóa quy trình và xây dựng niềm tin khách hàng.',
    subtitleEn: 'Financial and insurance service governance, quality control, process standardization, and trust building.',
    statusBadge: 'Chuẩn tuân thủ BCP',
    statusBadgeEn: 'BCP Compliant',
    coreCompetency:
      'Quản trị dịch vụ tài chính, bảo hiểm; kiểm soát chất lượng, chuẩn hóa quy trình và xây dựng niềm tin khách hàng.',
    experienceAndScale:
      'Quản trị dự án và kiểm định chất lượng dịch vụ khách hàng trong lĩnh vực bảo hiểm nhân thọ và tài chính tiêu dùng với yêu cầu pháp lý, bảo mật và tuân thủ nghiêm ngặt.',
    operationalCapabilityLabel: 'Năng lực vận hành',
    operationalCapability:
      'Thiết lập hệ thống kiểm soát chất lượng đa tầng, chuẩn hóa chuẩn mực tư vấn hợp đồng và bảo đảm tính liên tục kinh doanh (BCP).',
    keyResultsSummary:
      'Tối ưu hóa quy trình thẩm định – giải quyết quyền lợi bảo hiểm, nâng cao tính minh bạch trong tư vấn và củng cố niềm tin dài hạn của chủ hợp đồng.',
    valueDelivered:
      'Tối ưu hóa quy trình thẩm định – giải quyết quyền lợi bảo hiểm, nâng cao tính minh bạch trong tư vấn và củng cố niềm tin dài hạn của chủ hợp đồng.',
    techAndSystemsSummary:
      'Prudential Life CRM trên nền tảng AS400, VideoCall, Voice Recording, QA Monitoring và quy trình BCP.',
    techStack: ['Prudential Life CRM', 'AS400 Core', 'e-KYC VideoCall', 'Voice Recording', 'QA Monitoring', 'BCP System'],
    typicalRolesLine:
      'Call Center Project & Quality Manager | Quản trị Chất lượng và Trải nghiệm Khách hàng.',
    typicalEntitiesLabel: 'Doanh nghiệp tiêu biểu',
    typicalEntitiesLine: 'Prudential Vietnam, Finviet.',
    ecosystemNote: 'Bảo hiểm nhân thọ, dịch vụ tài chính cá nhân và quản trị tuân thủ doanh nghiệp.',
    professionalMessage:
      'Quản trị dịch vụ tài chính, bảo hiểm; kiểm soát chất lượng, chuẩn hóa quy trình và xây dựng niềm tin khách hàng.',
    tag: 'Tài chính & Bảo hiểm',
    desc: 'Quản trị dịch vụ tài chính, bảo hiểm; kiểm soát chất lượng, chuẩn hóa quy trình và xây dựng niềm tin khách hàng.',
    descEn: 'Financial and insurance service governance, quality control, process standardization, and trust building.',
    color: 'rose',
    icon: 'shield-check',
    customIllustrationUrl: 'https://i.postimg.cc/2y8LfJf1/Dich-vu-bao-hiem.webp',
    metrics: [
      { label: 'Thời gian xử lý yêu cầu hợp đồng', value: 'Rút ngắn 45%' },
      { label: 'Giải quyết ngay lần đầu (FCR)', value: 'Trên 92%' },
      { label: 'Duy trì hợp đồng (Retention)', value: 'Tăng 15%' },
      { label: 'Bảo đảm SLA', value: 'Đạt 95%' },
    ],
    experienceItems: [
      'Quản trị chất lượng dịch vụ tài chính, tư vấn bảo hiểm nhân thọ và trải nghiệm khách hàng theo chuẩn tập đoàn quốc tế.',
      'Thiết lập bộ tiêu chí đánh giá cuộc gọi, kiểm soát rủi ro pháp lý và huấn luyện kỹ năng xử lý tình huống nhạy cảm.',
      'Xây dựng và diễn tập kịch bản Business Continuity Planning (BCP) đảm bảo hệ thống tổng đài luôn thông suốt.',
    ],
    scaleAndScope: [
      { icon: 'users', label: 'Cấu trúc đội ngũ', content: 'Quản lý 12 chuyên viên chất lượng trực tiếp & điều phối hơn 40 tư vấn viên Call Center.' },
      { icon: 'folder', label: 'Danh mục quản lý', content: 'Hàng trăm nghìn hợp đồng bảo hiểm nhân thọ và hồ sơ yêu cầu quyền lợi.' },
      { icon: 'lock', label: 'Chuẩn mực tuân thủ', content: 'Kiểm soát 100% tính minh bạch thông tin, bảo mật dữ liệu tài chính và định danh KYC.' },
      { icon: 'refresh-cw', label: 'Cơ chế dự phòng', content: 'Vận hành mô hình BCP đa điểm bảo đảm dịch vụ không gián đoạn.' },
    ],
    operationalChallenges: [
      'Đảm bảo tính chính xác tuyệt đối và minh bạch pháp lý khi tư vấn điều khoản hợp đồng.',
      'Giải quyết thấu đáo hồ sơ yêu cầu quyền lợi bảo hiểm, bồi thường và khiếu nại nhạy cảm.',
      'Giám sát tuân thủ quy định bảo mật dữ liệu cá nhân và phòng chống rủi ro đạo đức.',
      'Duy trì tính liên tục của hoạt động phục vụ khách hàng trong mọi tình huống khẩn cấp (BCP).',
    ],
    techSolutions: [
      { name: 'Prudential Life CRM (AS400 Core)', desc: 'Hệ thống lõi quản lý vòng đời hợp đồng bảo hiểm, lịch sử đóng phí và quyền lợi khách hàng.' },
      { name: 'e-KYC VideoCall & Voice Recording', desc: 'Định danh trực tuyến, tư vấn có ghi hình/ghi âm phục vụ đối soát và kiểm toán độc lập.' },
      { name: 'QA Compliance Scoring & BCP System', desc: 'Hệ thống chấm điểm tuân thủ tự động và hạ tầng chuyển mạch dự phòng liên tục.' },
    ],
    operationalResults: [
      { indicator: 'Thời gian xử lý yêu cầu hợp đồng', outcome: 'Rút ngắn 45%' },
      { indicator: 'Giải quyết ngay lần liên hệ đầu tiên (FCR)', outcome: 'Trên 92%' },
      { indicator: 'Tỷ lệ duy trì hợp đồng (Retention)', outcome: 'Cải thiện thêm 15%' },
      { indicator: 'Cam kết chất lượng phục vụ (SLA)', outcome: 'Đạt 95%' },
    ],
    summaryNote:
      'Tối ưu hóa quy trình thẩm định – giải quyết quyền lợi bảo hiểm, nâng cao tính minh bạch trong tư vấn và củng cố niềm tin dài hạn của chủ hợp đồng.',
    rolesHeld: [
      'Call Center Project & Quality Manager',
      'Quản trị Chất lượng & Tuân thủ Dịch vụ Tài chính – Bảo hiểm',
    ],
    details: [
      'Quản trị chất lượng dịch vụ tài chính, tư vấn bảo hiểm trong môi trường tuân thủ cao.',
      'Quản lý 12 nhân sự trực tiếp và phối hợp vận hành hơn 40 chuyên viên tư vấn Call Center.',
      'Rút ngắn quy trình xử lý hợp đồng, nâng cao chỉ số FCR và tỷ lệ duy trì hợp đồng bền vững.',
    ],
    companies: ['Prudential Vietnam', 'Finviet'],
    companyLogos: [
      {
        name: 'Prudential Vietnam',
        logo: COMPANY_LOGOS.prudential,
        fallbackLogo: COMPANY_LOGOS.prudential,
        url: 'https://www.prudential.com.vn',
      },
      {
        name: 'Finviet',
        logo: COMPANY_LOGOS.finviet,
        fallbackLogo: COMPANY_LOGOS.finviet,
        url: 'https://finviet.com.vn',
      },
    ],
    tools: ['BCP Continuity Framework', 'ISO/COPC QA Audit', 'Claim Handling SOP', 'Compliance Risk Matrix', 'Policy Retention Loop'],
  },
  {
    id: '05',
    serviceCode: '6.5',
    title: 'Thanh toán Ví Điện tử',
    titleEn: 'Fintech, E-Wallets & Digital Payment Operations',
    subtitle: 'Tối ưu vận hành dịch vụ thanh toán số, hỗ trợ giao dịch, xử lý khiếu nại và nâng cao trải nghiệm người dùng.',
    subtitleEn: 'Digital payment service optimization, transaction support, dispute handling, and user experience enhancement.',
    statusBadge: 'RPA Hoàn tiền 90s',
    statusBadgeEn: 'RPA 90s Refund',
    coreCompetency:
      'Tối ưu vận hành dịch vụ thanh toán số, hỗ trợ giao dịch, xử lý khiếu nại và nâng cao trải nghiệm người dùng.',
    experienceAndScale:
      'Lãnh đạo khối dịch vụ khách hàng cho các siêu ứng dụng ví điện tử và cổng thanh toán số; tiên phong ứng dụng RPA và AI RAG tự động hóa tra soát – hoàn tiền tốc độ cao.',
    operationalCapabilityLabel: 'Năng lực vận hành',
    operationalCapability:
      'Điều phối đồng bộ đội ngũ In-house và mạng lưới đối tác BPO quy mô lớn, kết nối đối soát trực tiếp với hệ thống Core Banking và ngân hàng liên kết.',
    keyResultsSummary:
      'Chuyển đổi quy trình tra soát thủ công sang tự động hóa thời gian thực, bảo vệ an toàn dòng tiền người dùng và tối ưu hiệu suất vận hành BPO.',
    valueDelivered:
      'Chuyển đổi quy trình tra soát thủ công sang tự động hóa thời gian thực, bảo vệ an toàn dòng tiền người dùng và tối ưu hiệu suất vận hành BPO.',
    techAndSystemsSummary:
      'MoMo Admin CRM, Finviet CRM, Core Banking, RPA Automation, AI Bot ứng dụng RAG và mô hình điều phối xử lý sự cố War-Room Crisis Management.',
    techStack: ['MoMo Admin CRM', 'Finviet CRM', 'Core Banking', 'RPA Automation', 'AI Bot (RAG)', 'War-Room System'],
    typicalRolesLine:
      'Head of Customer Service | Operations Lead | Quản trị Vận hành Dịch vụ Tài chính số.',
    typicalEntitiesLabel: 'Doanh nghiệp tiêu biểu',
    typicalEntitiesLine: 'MoMo, ShopeePay, Ví ECO (Finviet).',
    ecosystemNote: 'Siêu ứng dụng Ví điện tử, cổng thanh toán số quốc gia và mạng lưới đại lý thu hộ – chi hộ.',
    professionalMessage:
      'Tối ưu vận hành dịch vụ thanh toán số, hỗ trợ giao dịch, xử lý khiếu nại và nâng cao trải nghiệm người dùng.',
    tag: 'Thanh toán Ví Điện tử',
    desc: 'Tối ưu vận hành dịch vụ thanh toán số, hỗ trợ giao dịch, xử lý khiếu nại và nâng cao trải nghiệm người dùng.',
    descEn: 'Digital payment service optimization, transaction support, dispute handling, and user experience enhancement.',
    color: 'purple',
    icon: 'credit-card',
    customIllustrationUrl: 'https://i.postimg.cc/zvtbDjJV/Thanh-toan-dien-tu.webp',
    metrics: [
      { label: 'Thời gian hoàn tiền (RPA)', value: '48 giờ → ~90 giây' },
      { label: 'CSAT', value: '98,2%' },
      { label: 'SLA BPO', value: '98,6%' },
      { label: 'Sự cố vận hành', value: 'Giảm 35%' },
    ],
    experienceItems: [
      'Quản trị vận hành dịch vụ tài chính số, tra soát giao dịch liên ngân hàng và tự động hóa quy trình hoàn tiền.',
      'Điều hành kết hợp đội ngũ nhân sự nội bộ (In-house) và các trung tâm đối tác BPO đạt chuẩn SLA khắt khe.',
      'Thiết lập cơ chế phản ứng nhanh War-Room xử lý sự cố kết nối ngân hàng và bảo vệ tài khoản người dùng.',
    ],
    scaleAndScope: [
      { icon: 'users', label: 'Nhân sự In-house', content: '60 – 120+ chuyên viên vận hành, tra soát tài chính và kiểm soát chất lượng.' },
      { icon: 'headphones', label: 'Quy mô đối tác BPO', content: 'Điều phối trên 150 bàn trực (seats) đa kênh theo chuẩn SLA tài chính số.' },
      { icon: 'globe', label: 'Độ phủ người dùng', content: 'Phục vụ hệ sinh thái hàng chục triệu người dùng cá nhân và điểm chấp nhận thanh toán (Merchants).' },
      { icon: 'repeat', label: 'Kết nối liên thông', content: 'Đối soát thời gian thực với hệ thống NAPAS, Core Banking và hàng chục ngân hàng đối tác.' },
    ],
    operationalChallenges: [
      'Xử lý tra soát, đối soát và hoàn tiền cho các giao dịch tài chính số phát sinh lỗi.',
      'Phát hiện sớm giao dịch bất thường, phòng chống lừa đảo chiếm đoạt tài khoản ví điện tử.',
      'Ứng phó tức thì khi xảy ra nghẽn lệnh Core Banking hoặc gián đoạn cổng thanh toán liên ngân hàng.',
    ],
    techSolutions: [
      { name: 'MoMo / Finviet Admin CRM & Core Banking', desc: 'Hệ thống quản trị giao dịch tài chính số và tra cứu trạng thái đối soát ngân hàng lõi.' },
      { name: 'RPA Refund Automation & AI Bot (RAG)', desc: 'Robot tự động hóa quy trình kiểm tra – hoàn tiền trong 90 giây và trợ lý AI giải đáp tri thức.' },
      { name: 'War-Room Incident Command System', desc: 'Hệ thống cảnh báo sớm và điều phối liên phòng ban xử lý sự cố dòng tiền theo thời gian thực.' },
    ],
    operationalResults: [
      { indicator: 'Ứng dụng RPA rút ngắn hoàn tiền', outcome: 'Từ 48 giờ xuống ~90 giây' },
      { indicator: 'Chỉ số hài lòng (CSAT)', outcome: 'Nâng lên 98,2%' },
      { indicator: 'Cam kết chất lượng BPO (SLA)', outcome: 'Đạt 98,6%' },
      { indicator: 'Tỷ lệ sự cố vận hành', outcome: 'Giảm 35%' },
    ],
    summaryNote:
      'Chuyển đổi quy trình tra soát thủ công sang tự động hóa thời gian thực, bảo vệ an toàn dòng tiền người dùng và tối ưu hiệu suất vận hành BPO.',
    rolesHeld: [
      'Head of Customer Service',
      'Operations Lead (In-house & BPO Governance)',
      'Quản trị Vận hành Dịch vụ Tài chính số',
    ],
    details: [
      'Quản trị dịch vụ tài chính số, tra soát giao dịch, kiểm soát rủi ro và tự động hóa vận hành.',
      'Quản lý 60–120+ nhân sự nội bộ và điều phối BPO >150 vị trí phục vụ hàng triệu người dùng.',
      'Ứng dụng RPA rút ngắn hoàn tiền từ 48 giờ xuống ~90 giây, bảo vệ dòng tiền và trải nghiệm thanh toán.',
    ],
    companies: ['MoMo', 'ShopeePay', 'Ví ECO (Finviet)'],
    companyLogos: [
      {
        name: 'MoMo',
        logo: COMPANY_LOGOS.momo,
        fallbackLogo: COMPANY_LOGOS.momo,
        url: 'https://momo.vn',
      },
      {
        name: 'ShopeePay',
        logo: COMPANY_LOGOS.shopeepay,
        fallbackLogo: COMPANY_LOGOS.shopeepay,
        url: 'https://shopeepay.vn',
      },
      {
        name: 'Ví ECO (Finviet)',
        logo: COMPANY_LOGOS.finviet,
        fallbackLogo: COMPANY_LOGOS.finviet,
        url: 'https://finviet.com.vn',
      },
    ],
    tools: ['BPO SLA Governance', 'Reconciliation SOP', 'e-KYC & Fraud Shield', 'War-Room Crisis Protocol', 'Fintech CSAT Matrix'],
  },
  {
    id: '06',
    serviceCode: '6.6',
    title: 'Xây dựng Hệ thống',
    titleEn: 'Strategic CX Consulting & Contact Center System Architecture',
    subtitle: 'Thiết kế và phát triển CRM, Dashboard, KPI, SOP, AI Chatbot và tự động hóa nhằm tối ưu quản trị, nhân lực và hiệu quả vận hành.',
    subtitleEn: 'Design and development of CRM, Dashboard, KPI, SOP, AI Chatbots, and automation to optimize management and efficiency.',
    statusBadge: 'Value Center 0-to-1',
    statusBadgeEn: 'Value Center 0-to-1',
    coreCompetency:
      'Thiết kế và phát triển CRM, Dashboard, KPI, SOP, AI Chatbot và tự động hóa nhằm tối ưu quản trị, nhân lực và hiệu quả vận hành.',
    experienceAndScale:
      'Đúc kết hơn 22 năm kinh nghiệm điều hành thực chiến thành bộ khung kiến trúc hệ thống CSKH – CX toàn diện, trực tiếp tư vấn và chuyển giao vận hành từ giai đoạn thiết lập (0-to-1) đến mở rộng quy mô.',
    operationalCapabilityLabel: 'Năng lực triển khai',
    operationalCapability:
      'May đo kiến trúc tổ chức, chuẩn hóa ma trận quy trình tri thức và tích hợp công nghệ AI/Automation phù hợp với đặc thù ngân sách của từng doanh nghiệp.',
    keyResultsSummary:
      'Chuyển đổi bộ phận CSKH từ mô hình trung tâm chi phí (Cost Center) thành trung tâm tạo giá trị (Value Center) đóng góp trực tiếp vào tăng trưởng và giữ chân khách hàng.',
    valueDelivered:
      'Chuyển đổi bộ phận CSKH từ mô hình trung tâm chi phí (Cost Center) thành trung tâm tạo giá trị (Value Center) đóng góp trực tiếp vào tăng trưởng và giữ chân khách hàng.',
    techAndSystemsSummary:
      'Zoho CRM, Salesforce CRM, AI Agent Copilot, Speech-to-Text Auto-QA, Notion SOP Matrix và các giải pháp tự động hóa quy trình.',
    techStack: ['Zoho CRM', 'Salesforce CRM', 'AI Agent Copilot', 'Speech-to-Text Auto-QA', 'Notion SOP Matrix', 'Workflow Automation'],
    typicalRolesLine:
      'CX & Service System Consultant | Head of CX Strategy | Customer Service Transformation Lead.',
    typicalEntitiesLabel: 'Đơn vị, hệ sinh thái tiêu biểu',
    typicalEntitiesLine: 'Power Service và các doanh nghiệp đối tác.',
    ecosystemNote: 'Tư vấn chiến lược CX, thiết kế Contact Center trọn gói và chuyển giao vận hành cho doanh nghiệp.',
    professionalMessage:
      'Thiết kế và phát triển CRM, Dashboard, KPI, SOP, AI Chatbot và tự động hóa nhằm tối ưu quản trị, nhân lực và hiệu quả vận hành.',
    tag: 'Xây dựng Hệ thống',
    desc: 'Thiết kế và phát triển CRM, Dashboard, KPI, SOP, AI Chatbot và tự động hóa nhằm tối ưu quản trị, nhân lực và hiệu quả vận hành.',
    descEn: 'Design and development of CRM, Dashboard, KPI, SOP, AI Chatbots, and automation to optimize management and efficiency.',
    color: 'emerald',
    icon: 'settings',
    customIllustrationUrl: 'https://i.postimg.cc/L4NZVHzT/Xay-dung-he-thong.webp',
    metrics: [
      { label: 'Hệ thống tài liệu SOP/KPI', value: 'Chuẩn hóa đồng bộ' },
      { label: 'Thời gian Onboarding', value: 'Rút ngắn 65%' },
      { label: 'Hiệu suất vận hành', value: 'Cải thiện 40%' },
      { label: 'Quy mô Contact Center', value: '10 – 150+ vị trí' },
    ],
    experienceItems: [
      'Tư vấn chiến lược CX, tái cấu trúc tổ chức và thiết kế mô hình Contact Center từ 10 đến trên 150 vị trí.',
      'Xây dựng trọn bộ khung năng lực, từ điển KPI/SLA, ma trận quy trình SOP và hệ thống kiểm định QA.',
      'Tích hợp AI Agent Copilot, tự động hóa chấm điểm cuộc gọi và xây dựng chương trình Voice of Customer (VoC).',
    ],
    scaleAndScope: [
      { icon: 'award', label: 'Bề dày thực chiến', content: 'Hơn 22 năm kinh nghiệm kiến thiết và điều hành hệ thống dịch vụ đa ngành.' },
      { icon: 'sliders', label: 'Biên độ quy mô', content: 'Thiết lập linh hoạt các mô hình Contact Center từ 10 đến 150+ bàn trực.' },
      { icon: 'layers', label: 'Phạm vi chuyển giao', content: 'Khảo sát, thiết kế tổ chức, xây dựng SOP/KPI, triển khai CRM và đào tạo đội ngũ.' },
      { icon: 'trending-up', label: 'Định hướng giá trị', content: 'Kiến tạo mô hình Value Center giúp tối ưu chi phí và gia tăng vòng đời khách hàng.' },
    ],
    operationalChallenges: [
      'Khảo sát hiện trạng, chẩn đoán điểm nghẽn và tái cấu trúc bộ máy CSKH.',
      'Thiết kế sơ đồ tổ chức, định biên nhân sự và cơ chế đánh giá lương thưởng theo KPI.',
      'Xây dựng chuẩn mực SLA, ma trận quy trình SOP và khung kiểm soát chất lượng QA.',
      'Thiết kế bản đồ hành trình khách hàng (Customer Journey) và luồng phản hồi VoC.',
    ],
    techSolutions: [
      { name: 'Zoho CRM & Salesforce Omnichannel', desc: 'Thiết kế kiến trúc dữ liệu khách hàng 360° và tự động hóa luồng xử lý ticket đa kênh.' },
      { name: 'AI Agent Copilot & Speech-to-Text Auto-QA', desc: 'Trợ lý AI gợi ý câu trả lời theo thời gian thực và phân tích chất lượng 100% cuộc gọi.' },
      { name: 'Notion SOP Matrix & Workflow Automation', desc: 'Cơ sở tri thức tương tác tập trung giúp nhân sự mới tra cứu quy trình tức thì.' },
    ],
    operationalResults: [
      { indicator: 'Hệ thống tài liệu SOP/KPI', outcome: 'Chuẩn hóa toàn diện' },
      { indicator: 'Thời gian đào tạo & hội nhập (Onboarding)', outcome: 'Rút ngắn 65%' },
      { indicator: 'Hiệu suất vận hành tổng thể', outcome: 'Cải thiện 40%' },
      { indicator: 'Mô hình giá trị', outcome: 'Cost Center → Value Center' },
    ],
    summaryNote:
      'Chuyển đổi bộ phận CSKH từ mô hình trung tâm chi phí (Cost Center) thành trung tâm tạo giá trị (Value Center) đóng góp trực tiếp vào tăng trưởng và giữ chân khách hàng.',
    rolesHeld: [
      'CX & Service System Consultant',
      'Head of CX Strategy',
      'Customer Service Transformation Lead',
    ],
    details: [
      'Tư vấn chiến lược CX, thiết kế mô hình vận hành, xây dựng Contact Center (10–150+ vị trí).',
      'Chuyển đổi hoạt động CSKH từ Cost Center thành Value Center bền vững.',
      'Chuẩn hóa SOP/KPI, rút ngắn 65% thời gian Onboarding, cải thiện 40% hiệu suất vận hành.',
    ],
    companies: ['Power Service', 'Các doanh nghiệp đối tác'],
    companyLogos: [
      {
        name: 'Power Service',
        logo: COMPANY_LOGOS.powerservice,
        fallbackLogo: COMPANY_LOGOS.powerservice,
        url: 'https://powerservice.vn',
      },
    ],
    tools: ['Customer Journey Mapping', 'VoC Analytics Framework', 'Competency & KPI Matrix', 'Onboarding Accelerator', 'BOT Transfer Model'],
  },
];

export const DOMAINS_DATA = SERVICES_DATA;

