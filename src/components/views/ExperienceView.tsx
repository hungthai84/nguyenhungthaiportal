'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/hooks/useTheme';

// Official Brand Logo Assets (13 Rectangular Brand Logos)
const BRAND_LOGOS = {
  finviet: "https://i.postimg.cc/3N47ZKHb/Finviet.webp",
  garena: "https://i.postimg.cc/gjXdKYPT/Garena.webp",
  gcafe: "https://i.postimg.cc/3N47ZKHf/GCafe.webp",
  htvc: "https://i.postimg.cc/C5BY4FVP/HTVC.webp",
  lbc: "https://i.postimg.cc/hvknyHSr/LBC.webp",
  mobifone: "https://i.postimg.cc/J0f8691x/Mobifone.webp",
  momo: "https://i.postimg.cc/90628vWg/Momo.webp",
  powerservice: "https://i.postimg.cc/0jTvWL8Z/Power-Service.webp",
  prudential: "https://i.postimg.cc/D09hjt2Y/Prudential.webp",
  shopee: "https://i.postimg.cc/zvsNt9Jt/Shopee.webp",
  shopeepay: "https://i.postimg.cc/kG0C1knp/Shopee-Paye.webp",
  v247: "https://i.postimg.cc/zvsNt9J6/V247.webp",
  ved: "https://i.postimg.cc/cCpW9Vsz/VED.webp"
};

export interface EcosystemLogo {
  src: string;
  name: string;
}

export interface MilestoneIntro {
  title: string;
  desc: string;
}

export interface MilestoneKpi {
  label: string;
  percent: number;
  displayValue: string;
}

export interface MilestonePhoto {
  src: string;
  title: string;
  desc: string;
}

export interface MilestoneItem {
  key: string;
  code: string;
  year: string;
  cardYearLabel: string;
  period: string;
  company: string;
  subCompanies: string;
  tag: string;
  hexColor: string;
  logoUrl: string;
  ecosystemLogos: EcosystemLogo[];
  bannerUrl: string;
  memoryImg: string;
  headcount: number;
  scaleDesc: string;
  tenure: string;
  roleTitle: string;
  location: string;
  highlightText: string;
  philosophy: string;
  industry: string;
  intro: MilestoneIntro[];
  tasks: string[];
  projects: string[];
  kpis: MilestoneKpi[];
  photos: MilestonePhoto[];
}

// Full structured dataset (8 Milestones)
const EXPERIENCE_MILESTONES: MilestoneItem[] = [
  {
    key: "2002",
    code: "4.8",
    year: "2002",
    cardYearLabel: "2002 - 2007",
    period: "Từ năm 2002 đến năm 2007",
    company: "Công ty",
    subCompanies: "Viễn thông MobiFone",
    tag: "Viễn thông",
    hexColor: "#0066FF",
    logoUrl: BRAND_LOGOS.mobifone,
    ecosystemLogos: [
      { src: BRAND_LOGOS.mobifone, name: "MobiFone" }
    ],
    bannerUrl: "https://i.postimg.cc/pLg6cTGy/Mobifone.webp",
    memoryImg: "https://i.postimg.cc/DwDN4kCM/Mobifone-1.webp",
    headcount: 12,
    scaleDesc: "12 nhân sự nhóm",
    tenure: "5 Năm",
    roleTitle: "Nhân viên CSKH",
    location: "TP. Hồ Chí Minh",
    highlightText: "Tôi bắt đầu sự nghiệp tại MobiFone, nơi tôi được đào tạo bài bản về dịch vụ khách hàng, quản lý tổng đài, xử lý sự cố và xây dựng quy trình phục vụ theo tiêu chuẩn ngành viễn thông.",
    philosophy: "Tuân thủ chuẩn mực tác phong chuyên nghiệp, lắng nghe tận tâm và phục vụ khách hàng theo quy trình chuẩn của ngành viễn thông.",
    industry: "Viễn thông di động / Call Center tập đoàn",
    intro: [
      {
        title: "1. Tư Vấn Nghiệp Vụ",
        desc: "Tiếp nhận và giải quyết các yêu cầu tư vấn dịch vụ, cước phí và khiếu nại viễn thông di động của khách hàng MobiFone."
      },
      {
        title: "2. Khảo Sát & Hướng Dẫn",
        desc: "Thực hiện các cuộc gọi Outbound khảo sát chất lượng mạng và hỗ trợ đào tạo, hướng dẫn nghiệp vụ cho nhân viên mới."
      },
      {
        title: "3. Quản Lý Khẩn Cấp",
        desc: "Xử lý linh hoạt các tình huống khẩn cấp, cuộc gọi khó hoặc quấy rối theo đúng quy chuẩn của tập đoàn."
      }
    ],
    tasks: [
      "1. Tiếp nhận và tư vấn cước, dịch vụ viễn thông di động MobiFone;",
      "2. Xử lý các khiếu nại phức tạp;",
      "3. Thực hiện cuộc gọi Outbound khảo sát chất lượng dịch vụ;",
      "4. Hỗ trợ hướng dẫn nghiệp vụ cho nhân viên mới;",
      "5. Xử lý các tình huống cuộc gọi quấy rối khẩn cấp."
    ],
    projects: [
      "5.1 · Phát triển đào tạo trực tuyến",
      "5.4 · Chiến lược Lấy Khách hàng làm Trung tâm & Khung TQA chuẩn COPC",
      "5.2 · Khung năng lực và lộ trình phát triển"
    ],
    kpis: [
      { label: "Hoàn thành nhiệm vụ tư vấn", percent: 100, displayValue: "100%" },
      { label: "Phản hồi & Xử lý khiếu nại", percent: 95, displayValue: "95%" },
      { label: "Đạt Chứng nhận Tổng đài viên xuất sắc MobiFone", percent: 100, displayValue: "100%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/DwDN4kCM/Mobifone-1.webp", title: "Mobifone 1", desc: "Kỷ niệm công tác tại MobiFone" },
      { src: "https://i.postimg.cc/wjPrR8Wr/Mobifone-2.webp", title: "Mobifone 2", desc: "Đội ngũ CSKH MobiFone" },
      { src: "https://i.postimg.cc/htwYQWC6/Mobifone-3.webp", title: "Mobifone 3", desc: "Hoạt động nghiệp vụ tổng đài MobiFone" }
    ]
  },
  {
    key: "2007",
    code: "4.7",
    year: "2007",
    cardYearLabel: "2007 - 2011",
    period: "Từ năm 2007 đến năm 2011",
    company: "Công ty",
    subCompanies: "Viễn Liên V247",
    tag: "Viễn thông quốc tế",
    hexColor: "#7C4DFF",
    logoUrl: BRAND_LOGOS.v247,
    ecosystemLogos: [
      { src: BRAND_LOGOS.v247, name: "V247 Telecom" }
    ],
    bannerUrl: "https://i.postimg.cc/Sxwv1sTC/v247.webp",
    memoryImg: "https://i.postimg.cc/0NwBpWFy/V247-1.webp",
    headcount: 12,
    scaleDesc: "12 nhân sự trực tiếp",
    tenure: "4 Năm",
    roleTitle: "Giám sát chăm sóc khách hàng",
    location: "TP. Hồ Chí Minh",
    highlightText: "Gia nhập Viễn Liên V247, tôi tiếp tục phát triển năng lực quản lý đội ngũ, giám sát chất lượng dịch vụ và tối ưu hiệu quả vận hành của trung tâm chăm sóc khách hàng.",
    philosophy: "Đảm bảo chất lượng kết nối thông suốt 24/7, kiểm soát chặt chẽ tiêu chuẩn dịch vụ và hỗ trợ kịp thời cho khách hàng quốc tế.",
    industry: "Viễn thông quốc tế / Contact Center 24/7",
    intro: [
      {
        title: "1. Giám Sát Đa Kênh",
        desc: "Quản lý và giám sát hoạt động CSKH trên các kênh Email, Fax, Điện thoại và Live Chat, điều phối cuộc gọi theo lưu lượng thực tế."
      },
      {
        title: "2. Đánh Giá Chất Lượng",
        desc: "Thực hiện chấm điểm chất lượng cuộc gọi (QA Call Scoring), huấn luyện kỹ năng nghiệp vụ và lập lịch trực ca vận hành 24/7."
      },
      {
        title: "3. Xử Lý Khiếu Nại",
        desc: "Giải quyết các khiếu nại về cước và chất lượng dịch vụ viễn thông quốc tế cho khách hàng và kiều bào."
      }
    ],
    tasks: [
      "1. Quản lý và giám sát vận hành đội ngũ CSKH đa kênh (Email, Fax, Phone, Live Chat);",
      "2. Phân bổ cuộc gọi theo lưu lượng thực tế;",
      "3. Đánh giá chất lượng cuộc gọi (QA Call Scoring);",
      "4. Huấn luyện kỹ năng cho nhân viên;",
      "5. Lập lịch trực ca 24/7;",
      "6. Giải quyết khiếu nại cước viễn thông quốc tế."
    ],
    projects: [
      "5.1 · Phát triển đào tạo trực tuyến",
      "5.4 · Chiến lược Lấy Khách hàng làm Trung tâm & Khung TQA chuẩn COPC",
      "2.1 · Chuẩn hóa quy trình CSKH"
    ],
    kpis: [
      { label: "Đào tạo Onboarding nhân viên mới", percent: 96, displayValue: "96%" },
      { label: "Biên soạn tài liệu nghiệp vụ", percent: 100, displayValue: "100%" },
      { label: "Chỉ số giải quyết cuộc gọi SLA", percent: 95, displayValue: "95%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/0NwBpWFy/V247-1.webp", title: "V247 1", desc: "Kỷ niệm công tác tại V247" },
      { src: "https://i.postimg.cc/PqwRm39x/V247-2.webp", title: "V247 2", desc: "Đội ngũ Giám sát & CSKH V247" },
      { src: "https://i.postimg.cc/QMTyp4w9/V247-3.webp", title: "V247 3", desc: "Hoạt động vận hành Contact Center 24/7" },
      { src: "https://i.postimg.cc/g0ZTvSQL/V247-4.webp", title: "V247 4", desc: "Đào tạo nghiệp vụ nội bộ V247" },
      { src: "https://i.postimg.cc/6Qvmdjgv/V247-5.webp", title: "V247 5", desc: "Gắn kết tập thể Viễn Liên V247" }
    ]
  },
  {
    key: "2011",
    code: "4.6",
    year: "2011",
    cardYearLabel: "2011 - 2013",
    period: "Từ năm 2011 đến năm 2013",
    company: "Công ty CP",
    subCompanies: "Băng thông Rộng LBC",
    tag: "Truyền thông",
    hexColor: "#00C853",
    logoUrl: BRAND_LOGOS.lbc,
    ecosystemLogos: [
      { src: BRAND_LOGOS.lbc, name: "LBC Broadband" },
      { src: BRAND_LOGOS.htvc, name: "Truyền hình cáp HTVC" }
    ],
    bannerUrl: "https://i.postimg.cc/qv95DRbN/LBC.webp",
    memoryImg: "https://i.postimg.cc/P5c7vs62/HTVC-1.webp",
    headcount: 12,
    scaleDesc: "12 nhân sự trực tiếp",
    tenure: "2 Năm",
    roleTitle: "Trưởng Phòng Dịch vụ Khách hàng",
    location: "TP. Hồ Chí Minh",
    highlightText: "Đây là dấu mốc quan trọng khi tôi lần đầu đảm nhiệm vị trí Trưởng phòng CSKH. Từ một nhà quản lý vận hành, tôi chuyển mình trở thành một nhà quản trị toàn diện.",
    philosophy: "Đảm bảo phản hồi và xử lý sự cố kỹ thuật nhanh chóng, gia tăng tỷ lệ giữ chân khách hàng (Retention Rate) và nâng cao uy tín dịch vụ.",
    industry: "Truyền thông / Truyền hình cáp HTVC / Internet Băng rộng",
    intro: [
      {
        title: "1. Điều Hành Toàn Diện",
        desc: "Trực tiếp quản lý hoạt động phòng CSKH, chuẩn hóa quy trình xử lý sự cố truyền hình cáp và dịch vụ internet băng rộng."
      },
      {
        title: "2. Phối Hợp MKT",
        desc: "Triển khai khảo sát mức độ hài lòng, phân tích thị trường, chăm sóc khách hàng VIP và phối hợp các chương trình khuyến mãi."
      },
      {
        title: "3. Quản Lý Ngân Sách",
        desc: "Xây dựng kế hoạch hoạt động và kiểm soát ngân sách vận hành phòng CSKH hàng năm."
      }
    ],
    tasks: [
      "1. Quản lý điều hành toàn diện phòng CSKH;",
      "2. Cải thiện sản phẩm dịch vụ;",
      "3. Thực hiện khảo sát độ hài lòng khách hàng;",
      "4. Phối hợp phòng Marketing triển khai chương trình khuyến mãi;",
      "5. Phân tích đối thủ cạnh tranh, lập kế hoạch và trực tiếp thăm hỏi khách hàng VIP;",
      "6. Xây dựng và kiểm soát ngân sách CSKH hàng năm."
    ],
    projects: [
      "1.1 · Xây dựng và vận hành Phòng Dịch vụ Khách hàng",
      "1.2 · Thiết lập mục tiêu phòng ban",
      "3.1 · Nâng cao chất lượng trải nghiệm khách hàng",
      "2.1 · Chuẩn hóa quy trình CSKH",
      "2.4 · Quản lý chiến dịch Outbound",
      "4.2 · Phân tích & Báo cáo"
    ],
    kpis: [
      { label: "Chuẩn hóa quy trình SOP", percent: 100, displayValue: "100%" },
      { label: "Phản hồi & Hỗ trợ sự cố", percent: 95, displayValue: "95%" },
      { label: "Khảo sát sự hài lòng CSAT", percent: 92, displayValue: "92%" },
      { label: "Hoàn thành kế hoạch ngân sách", percent: 100, displayValue: "100%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/P5c7vs62/HTVC-1.webp", title: "HTVC 1", desc: "Hoạt động Phòng CSKH LBC - HTVC" },
      { src: "https://i.postimg.cc/3x6q05LL/HTVC-2.webp", title: "HTVC 2", desc: "Đội ngũ CSKH Truyền hình cáp HTVC" },
      { src: "https://i.postimg.cc/9QSkw5x1/HTVC-3.webp", title: "HTVC 3", desc: "Triển khai chương trình chăm sóc khách hàng" },
      { src: "https://i.postimg.cc/Mp4Lf2s3/HTVC-4.webp", title: "HTVC 4", desc: "Kỷ niệm công tác tại LBC HTVC" }
    ]
  },
  {
    key: "2013",
    code: "4.5",
    year: "2013",
    cardYearLabel: "2013 - 2016",
    period: "Từ năm 2013 đến năm 2016",
    company: "Công ty cổ phần",
    subCompanies: "Vietnam eSport (VED)",
    tag: "eSport, Game & TMĐT",
    hexColor: "#ED1C24",
    logoUrl: BRAND_LOGOS.ved,
    ecosystemLogos: [
      { src: BRAND_LOGOS.ved, name: "Vietnam eSports (VED)" },
      { src: BRAND_LOGOS.garena, name: "Garena" },
      { src: BRAND_LOGOS.gcafe, name: "GCafe" },
      { src: BRAND_LOGOS.shopee, name: "Shopee" },
      { src: BRAND_LOGOS.shopeepay, name: "ShopeePay" }
    ],
    bannerUrl: "https://i.postimg.cc/RZjDpFsw/VED.webp",
    memoryImg: "https://i.postimg.cc/wvYbF5YR/VED-1.webp",
    headcount: 130,
    scaleDesc: "130 nhân sự trực tiếp (80+ Game Supporter, CSKH, Fraud)",
    tenure: "3 Năm",
    roleTitle: "Trưởng phòng CSKH",
    location: "TP. Hồ Chí Minh",
    highlightText: "Gia nhập Garena, tôi quản lý hoạt động chăm sóc khách hàng trong lĩnh vực game trực tuyến, nơi yêu cầu tốc độ xử lý nhanh, độ chính xác cao và khả năng đáp ứng lượng khách hàng rất lớn.",
    philosophy: "Đảm bảo tốc độ phản hồi nhanh (>50.000 ticket/ngày), bảo mật tài khoản người dùng và duy trì khả năng vận hành ổn định trong các sự kiện lớn.",
    industry: "eSports / Game Online / E-commerce (Shopee) / Ví điện tử (ShopeePay/AirPay) / GCafe",
    intro: [
      {
        title: "1. Khởi Tạo Sản Phẩm",
        desc: "Tham gia xây dựng hệ thống CSKH cho các sản phẩm mới gồm Shopee, AirPay, Liên Quân Mobile và Liên Minh Huyền Thoại."
      },
      {
        title: "2. Tổ Chức & Chuẩn Hóa",
        desc: "Quản lý bộ máy 130 nhân sự, chuẩn hóa Visual SOP, phát triển hệ thống CRM nội bộ Garena Customer Desk và đào tạo đội ngũ quản lý cấp trung."
      },
      {
        title: "3. Hỗ Trợ Sự Kiện",
        desc: "Giải quyết khiếu nại đơn hàng TMĐT, xử lý sự cố tài khoản game lưu lượng lớn và phối hợp vận hành CSKH tại các giải đấu eSports."
      }
    ],
    tasks: [
      "1. Tham gia xây dựng dự án sản phẩm mới (Shopee, AirPay, Liên Quân Mobile, LMHT);",
      "2. Quản lý tổ chức bộ máy 130 nhân sự;",
      "3. Chuẩn hóa Visual SOP;",
      "4. Kiến trúc CRM nội bộ Garena Customer Desk;",
      "5. Đào tạo đội ngũ quản lý cấp trung;",
      "6. Giải quyết khiếu nại đơn hàng TMĐT & sự cố tài khoản game lượng truy cập khủng; phối hợp CSKH tại các giải đấu eSports lớn."
    ],
    projects: [
      "1.1 · Xây dựng và vận hành Phòng Dịch vụ Khách hàng",
      "4.1 · Xây dựng hệ thống CRM",
      "5.2 · Khung năng lực và lộ trình phát triển",
      "2.1 · Chuẩn hóa quy trình CSKH",
      "5.1 · Phát triển đào tạo trực tuyến",
      "5.3 · Thành lập Trung tâm Hỗ trợ Khách hàng"
    ],
    kpis: [
      { label: "Chuẩn hóa quy trình SOP", percent: 100, displayValue: "100%" },
      { label: "Tốc độ phản hồi Chat/Ticket", percent: 100, displayValue: "< 30 giây" },
      { label: "Điểm CSAT", percent: 96, displayValue: "96%" },
      { label: "Hoàn thành dự án Onboarding & Đào tạo nội bộ", percent: 100, displayValue: "100%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/wvYbF5YR/VED-1.webp", title: "VED 1", desc: "Đội ngũ 130 nhân sự CSKH VED - Garena" },
      { src: "https://i.postimg.cc/Ls1bzCwP/VED-2.webp", title: "VED 2", desc: "Hoạt động vận hành sự kiện eSports" },
      { src: "https://i.postimg.cc/DZ3Y5Q3b/VED-3.webp", title: "VED 3", desc: "Đào tạo & phát triển đội ngũ VED" },
      { src: "https://i.postimg.cc/JnCdK3Ck/VED-4.webp", title: "VED 4", desc: "Kỷ niệm công tác tại Vietnam Esports" }
    ]
  },
  {
    key: "2016",
    code: "4.4",
    year: "2016",
    cardYearLabel: "2016 - 2018",
    period: "Từ năm 2016 đến năm 2018",
    company: "Công ty BHNT",
    subCompanies: "Prudential VN",
    tag: "Bảo hiểm",
    hexColor: "#FF5252",
    logoUrl: BRAND_LOGOS.prudential,
    ecosystemLogos: [
      { src: BRAND_LOGOS.prudential, name: "Prudential Vietnam" }
    ],
    bannerUrl: "https://i.postimg.cc/Z51MsR7N/Prudentinal.webp",
    memoryImg: "https://i.postimg.cc/FKLBjW8X/Prudential-1.webp",
    headcount: 52,
    scaleDesc: "12 nhân sự trực tiếp + 40+ Chuyên viên tư vấn",
    tenure: "2 Năm",
    roleTitle: "Trưởng Phòng Call Center",
    location: "TP. Hồ Chí Minh",
    highlightText: "Tại Prudential, tôi có cơ hội làm việc trong lĩnh vực bảo hiểm – một ngành dịch vụ đòi hỏi tính chính xác, minh bạch và mức độ tin cậy rất cao.",
    philosophy: "Đảm bảo tính chính xác tuyệt đối trong tư vấn hợp đồng bảo hiểm, xây dựng trải nghiệm dịch vụ chuẩn mực và duy trì tỷ lệ giải quyết ngay từ lần đầu (FCR > 92%).",
    industry: "Bảo hiểm nhân thọ / Tài chính cao cấp",
    intro: [
      {
        title: "1. Vận Hành Hệ Thống",
        desc: "Quản lý hoạt động Call Center bảo hiểm, tổ chức và sắp xếp nhân sự phù hợp cho giai đoạn chuyển đổi hệ thống mới."
      },
      {
        title: "2. Đổi Mới Kênh Hỗ Trợ",
        desc: "Xây dựng quy trình tư vấn qua Video Call và phối hợp kết nối mảng thương mại điện tử (E-commerce) với hệ thống tổng đài."
      },
      {
        title: "3. An Toàn Vận Hành",
        desc: "Cải tiến hệ thống BCP ứng phó sự cố và phối hợp giải quyết các nghiệp vụ đáo hạn, bồi thường bảo hiểm."
      }
    ],
    tasks: [
      "1. Quản lý hệ thống Callcenter bảo hiểm của Prudential;",
      "2. Sắp xếp nhân sự cho hệ thống chuyển đổi mới;",
      "3. Xây dựng và phối hợp đưa E-commerce kết nối Callcenter;",
      "4. Xây dựng quy trình quản trị tư vấn qua kênh Videocall;",
      "5. Xây dựng và chỉnh sửa lại hệ thống BCP ứng phó sự cố;",
      "6. Phối hợp giải quyết quyền lợi đáo hạn và bồi thường bảo hiểm."
    ],
    projects: [
      "3.2 · Quản lý dự án CSKH",
      "2.2 · Tối ưu hóa kênh hỗ trợ",
      "3.1 · Nâng cao chất lượng trải nghiệm khách hàng",
      "3.3 · Đảm bảo chất lượng dịch vụ",
      "2.3 · Triển khai tự động hóa"
    ],
    kpis: [
      { label: "Quản lý Call Center SLA", percent: 95, displayValue: "95%" },
      { label: "Giảm 45% thời gian xử lý yêu cầu hợp đồng", percent: 45, displayValue: "45%" },
      { label: "Tỷ lệ FCR", percent: 92, displayValue: "> 92%" },
      { label: "Thương mại điện tử bảo hiểm", percent: 85, displayValue: "85%" },
      { label: "Chuẩn hóa quy trình BCP", percent: 100, displayValue: "100%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/FKLBjW8X/Prudential-1.webp", title: "Prudential 1", desc: "Đội ngũ Call Center Prudential Vietnam" },
      { src: "https://i.postimg.cc/FKLBjW84/Prudential-2.webp", title: "Prudential 2", desc: "Hoạt động quản trị chất lượng dịch vụ" },
      { src: "https://i.postimg.cc/Ls1bzCwm/Prudential-3.webp", title: "Prudential 3", desc: "Triển khai dự án tư vấn Video Call" },
      { src: "https://i.postimg.cc/9f7nG8KX/Prudential-4.webp", title: "Prudential 4", desc: "Đào tạo & huấn luyện chuyên viên tư vấn" },
      { src: "https://i.postimg.cc/tgxMhSwC/Prudential-5.webp", title: "Prudential 5", desc: "Sự kiện nội bộ Prudential Vietnam" },
      { src: "https://i.postimg.cc/SKMvWT3J/Prudential-6.webp", title: "Prudential 6", desc: "Vinh danh tập thể xuất sắc" },
      { src: "https://i.postimg.cc/CKqQjPXR/Prudential-7.webp", title: "Prudential 7", desc: "Kỷ niệm công tác tại Prudential" }
    ]
  },
  {
    key: "2018",
    code: "4.3",
    year: "2018",
    cardYearLabel: "2018 - 2021",
    period: "Từ năm 2018 đến năm 2021",
    company: "Công ty cổ phần",
    subCompanies: "Dịch vụ Mservice (MoMo)",
    tag: "FinTech",
    hexColor: "#EC008C",
    logoUrl: BRAND_LOGOS.momo,
    ecosystemLogos: [
      { src: BRAND_LOGOS.momo, name: "Ví điện tử MoMo (M_Service)" }
    ],
    bannerUrl: "https://i.postimg.cc/CxWQr1P1/Momo.webp",
    memoryImg: "https://i.postimg.cc/pL7S5b0g/Momo-1.webp",
    headcount: 60,
    scaleDesc: "60 nhân sự nội bộ + Hàng trăm nhân sự BPO (Mắt Bảo,...)",
    tenure: "3 Năm",
    roleTitle: "Trưởng Phòng CSKH",
    location: "TP. Hồ Chí Minh",
    highlightText: "Gia nhập MoMo, tôi tiếp tục mở rộng kinh nghiệm trong lĩnh vực tài chính số. Tôi tập trung tối ưu quy trình hỗ trợ khách hàng, nâng cao hiệu quả vận hành, ứng dụng công nghệ vào quản trị dịch vụ và cải thiện trải nghiệm khách hàng trên nền tảng số.",
    philosophy: "Đảm bảo dịch vụ khách hàng vận hành ổn định, phản hồi nhanh (SLA > 98%) và duy trì trải nghiệm thanh toán số liền mạch ngay cả trong các giai đoạn cao điểm.",
    industry: "FinTech / Ví điện tử / Thanh toán số",
    intro: [
      {
        title: "1. Vận Hành Tối Ưu",
        desc: "Xây dựng và tinh gọn quy trình CSKH đa kênh, tự động hóa luồng xử lý yêu cầu và kiểm soát chặt chẽ chỉ số SLA/KPI cho cả đội ngũ nội bộ lẫn đối tác BPO."
      },
      {
        title: "2. Xử Lý Sự Cố",
        desc: "Phối hợp trực tiếp cùng các bộ phận Công nghệ, Sản phẩm, Pháp chế và Ngân hàng để giải quyết nhanh các vấn đề giao dịch, khiếu nại và rủi ro phát sinh."
      },
      {
        title: "3. Xây Dựng Hệ Thống",
        desc: "Phát triển hệ thống CRM quản trị quan hệ khách hàng thời gian thực, chuẩn hóa quy trình SOP và đào tạo nâng cao năng lực đội ngũ."
      }
    ],
    tasks: [
      "1. Quản lý phòng Dịch Vụ Khách Hàng đa kênh (Ví điện tử MoMo);",
      "2. Xây dựng hệ thống CRM - Quan hệ khách hàng thời gian thực;",
      "3. Xây dựng và cải thiện quy trình phối hợp cùng pháp lý; đào tạo và cải thiện khả năng Dịch Vụ Khách Hàng của nhân viên;",
      "4. Chịu trách nhiệm toàn bộ KPIs và tỷ lệ giải quyết tra soát;",
      "5. Đánh giá và nâng cấp trải nghiệm khách hàng in-app;",
      "6. Quản lý đối tác gia công BPO Mắt Bão."
    ],
    projects: [
      "1.1 · Xây dựng và vận hành Phòng Dịch vụ Khách hàng",
      "3.3 · Đảm bảo chất lượng dịch vụ",
      "2.1 · Chuẩn hóa quy trình CSKH",
      "2.3 · Triển khai tự động hóa",
      "4.2 · Phân tích & Báo cáo",
      "4.3 · Khảo sát & Đánh giá khách hàng",
      "5.3 · Thành lập Trung tâm Hỗ trợ Khách hàng",
      "3.4 · Quản trị vận hành BPO"
    ],
    kpis: [
      { label: "Chuẩn hóa quy trình SOP", percent: 100, displayValue: "100%" },
      { label: "Điểm CSAT/NPS", percent: 98.2, displayValue: "98.2%" },
      { label: "Tỷ lệ giải quyết sự cố công nghệ", percent: 95, displayValue: "95%" },
      { label: "Quản lý đối tác BPO SLA", percent: 98.6, displayValue: "98.6%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/pL7S5b0g/Momo-1.webp", title: "Momo 1", desc: "Đội ngũ Dịch vụ Khách hàng Ví MoMo" },
      { src: "https://i.postimg.cc/T3Ss5M78/Momo-2.webp", title: "Momo 2", desc: "Vận hành Trung tâm Hỗ trợ Khách hàng MoMo" },
      { src: "https://i.postimg.cc/9QSkw585/Momo-3.webp", title: "Momo 3", desc: "Hoạt động đào tạo & phát triển nhân sự" },
      { src: "https://i.postimg.cc/t4fcnQSy/Momo-4.webp", title: "Momo 4", desc: "Chiến dịch Mega-Sale & Lễ Tết tại MoMo" },
      { src: "https://i.postimg.cc/QdPzKG4x/Momo-5.webp", title: "Momo 5", desc: "Phối hợp đối tác BPO & quản trị chất lượng" },
      { src: "https://i.postimg.cc/htwYQWyS/Momo-6.webp", title: "Momo 6", desc: "Vinh danh tập thể CSKH xuất sắc" },
      { src: "https://i.postimg.cc/nh5W9bRL/Momo-7.webp", title: "Momo 7", desc: "Sự kiện văn hóa doanh nghiệp M_Service" },
      { src: "https://i.postimg.cc/cLjzty9H/Momo-8.webp", title: "Momo 8", desc: "Kỷ niệm công tác tại Ví điện tử MoMo" }
    ]
  },
  {
    key: "2023",
    code: "4.2",
    year: "2023",
    cardYearLabel: "2023 - 2024",
    period: "Từ năm 2023 đến năm 2024",
    company: "Công ty cổ phần",
    subCompanies: "Công nghệ Finviet",
    tag: "FinTech & AI",
    hexColor: "#FFB300",
    logoUrl: BRAND_LOGOS.finviet,
    ecosystemLogos: [
      { src: BRAND_LOGOS.finviet, name: "Finviet ECO" }
    ],
    bannerUrl: "https://i.postimg.cc/HkfhvxZV/Finviet.webp",
    memoryImg: "https://i.postimg.cc/L87WgKyx/Finviet-1.webp",
    headcount: 17,
    scaleDesc: "17 nhân sự trực tiếp",
    tenure: "1 Năm",
    roleTitle: "Trưởng Phòng CSKH",
    location: "TP. Hồ Chí Minh",
    highlightText: "Tại Ví ECO, tôi tiếp tục phát triển chuyên môn trong lĩnh vực tài chính, nơi mọi hoạt động đều đặt yêu cầu cao về tính chính xác, minh bạch và sự tin cậy.",
    philosophy: "Kiên định với nguyên tắc xây dựng hệ thống nền tảng vững chắc trước khi mở rộng quy mô, kết hợp giữa quy trình, công nghệ tự động hóa và phát triển con người, luôn lấy sự tin cậy của khách hàng làm trung tâm.",
    industry: "FinTech / Ví điện tử / Công nghệ tài chính",
    intro: [
      {
        title: "1. Mở Rộng Hệ Sinh Thái & Dịch Vụ",
        desc: "Trực tiếp tham gia thiết lập và tối ưu hóa hệ thống CSKH từ giai đoạn đầu cho nhiều dịch vụ FinTech và Ví điện tử ECO."
      },
      {
        title: "2. Chuyển Đổi Số TMĐT & FinTech",
        desc: "Số hóa hành trình trải nghiệm người dùng, triển khai hỗ trợ đa kênh (Omnichannel) và khai thác dữ liệu giao dịch để kiểm soát rủi ro."
      },
      {
        title: "3. Quản Trị Nguồn Lực & Đội Ngũ",
        desc: "Trực tiếp điều hành và phát triển bộ máy CSKH, chuẩn hóa quy trình SOP, thiết lập hệ thống KPI/SLA và đào tạo nhân lực kế thừa."
      }
    ],
    tasks: [
      "1. Quản lý và giám sát đội ngũ Dịch Vụ Khách Hàng Finviet;",
      "2. Theo dõi, phân bổ cuộc gọi và xử lý ticket tự động;",
      "3. Đánh giá và huấn luyện nhân viên Dịch Vụ Khách Hàng;",
      "4. Lập kế hoạch và lịch trình vận hành hệ thống;",
      "5. Xây dựng AI Bot CSKH tự động trả lời 24/7;",
      "6. Quản lý yêu cầu khách hàng đa kênh (Email, Hotline, Chat);",
      "7. Khảo sát sự hài lòng và phân tích dữ liệu CRM."
    ],
    projects: [
      "1.1 · Xây dựng và vận hành Phòng Dịch vụ Khách hàng",
      "2.1 · Chuẩn hóa quy trình CSKH",
      "2.3 · Triển khai tự động hóa",
      "4.1 · Xây dựng hệ thống CRM",
      "4.4 · Xây dựng AI Bot",
      "5.1 · Phát triển đào tạo trực tuyến"
    ],
    kpis: [
      { label: "Chuẩn hóa quy trình", percent: 100, displayValue: "100%" },
      { label: "Phản hồi & Hỗ trợ", percent: 80, displayValue: "80%" },
      { label: "Hỗ trợ sự kiện lớn", percent: 70, displayValue: "70%" },
      { label: "Hoàn thành dự án", percent: 80, displayValue: "80%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/L87WgKyx/Finviet-1.webp", title: "Finviet 1", desc: "Đội ngũ Phòng Dịch vụ Khách hàng Finviet" }
    ]
  },
  {
    key: "2026",
    code: "4.1",
    year: "2026",
    cardYearLabel: "2026+ đến hiện tại",
    period: "Từ năm 2026 đến hiện tại",
    company: "Sẵn sàng",
    subCompanies: "Cho thử thách mới",
    tag: "Lãnh đạo Chiến lược",
    hexColor: "#0066FF",
    logoUrl: BRAND_LOGOS.powerservice,
    ecosystemLogos: [
      { src: BRAND_LOGOS.powerservice, name: "Power Service CX" }
    ],
    bannerUrl: "https://i.postimg.cc/P5BRVx3Z/Tim-Co-hoi.webp",
    memoryImg: "https://i.postimg.cc/P5BRVx3Z/Tim-Co-hoi.webp",
    headcount: 150,
    scaleDesc: "Lãnh đạo cấp phòng ban (> 100 – 150+ nhân sự điều hành đa ca, đa kênh)",
    tenure: "Hiện tại",
    roleTitle: "Trưởng phòng CSKH",
    location: "TP. Hồ Chí Minh",
    highlightText: "Sẵn sàng đảm nhận vị trí Trưởng phòng Dịch vụ Khách hàng (Head of CS) hoặc Giám đốc Trải nghiệm Khách hàng (CS Director) tại các doanh nghiệp Công nghệ, FinTech, Bảo hiểm.",
    philosophy: "Đảm bảo tính liên tục của dịch vụ 24/7, duy trì tiêu chuẩn CSAT/NPS tối thiểu 95% - 98%, chuẩn hóa 100% tài liệu quy trình vận hành SOP.",
    industry: "Công nghệ / FinTech / Bảo hiểm / Bưu chính / Game & eSports / Viễn thông / CRM & Chuyển đổi số",
    intro: [
      {
        title: "1. Hoạch Định & Thực Thi Strategy",
        desc: "Hoạch định & thực thi CX Strategy 2026+; tích hợp Generative AI, RAG & Automation CRM thế hệ mới."
      },
      {
        title: "2. Chuẩn Hóa Contact Center",
        desc: "Chuẩn hóa và tối ưu hóa vận hành Contact Center đa kênh; kiến tạo bộ chỉ số KPI, CSAT, NPS, FCR, SLA chuẩn quốc tế COPC."
      },
      {
        title: "3. Đào Tạo Lãnh Đạo Kế Thừa",
        desc: "Chú trọng đào tạo và phát triển đội ngũ lãnh đạo kế thừa."
      }
    ],
    tasks: [
      "1. Hoạch định và thực thi chiến lược CX Strategy 2026+;",
      "2. Tích hợp Generative AI, RAG & Automation CRM thế hệ mới;",
      "3. Chuẩn hóa và tối ưu hóa vận hành Contact Center đa kênh;",
      "4. Kiến tạo bộ chỉ số KPI, CSAT, NPS, FCR, SLA chuẩn quốc tế COPC;",
      "5. Đào tạo phát triển lãnh đạo kế thừa."
    ],
    projects: [
      "1. Triển khai Hệ sinh thái AI Agent Copilot",
      "2. Speech-to-Text Auto-QA",
      "3. Chuyển đổi số toàn diện cho Contact Center thế hệ mới"
    ],
    kpis: [
      { label: "Sẵn sàng vận hành 24/7", percent: 100, displayValue: "100%" },
      { label: "Ứng dụng AI Chatbot & Automation", percent: 98, displayValue: "98%" },
      { label: "Tối ưu hóa chỉ số CSAT/NPS", percent: 95, displayValue: "> 95%" },
      { label: "Chuẩn hóa quy trình SOP 2026", percent: 100, displayValue: "100%" }
    ],
    photos: [
      { src: "https://i.postimg.cc/P5BRVx3Z/Tim-Co-hoi.webp", title: "Tìm cơ hội", desc: "Sẵn sàng cho thử thách mới (2026+ đến hiện tại)" }
    ]
  }
];

// Reusable Rectangular Brand Logo Component
const RectangularBrandLogo = ({ logoUrl, altText, sizeClass = "w-[144px] h-[36px]" }: { logoUrl: string; altText: string; sizeClass?: string }) => {
  const [imgSrc, setImgSrc] = useState(logoUrl);

  useEffect(() => {
    setImgSrc(logoUrl);
  }, [logoUrl]);

  const fallbackUrl = `https://placehold.co/160x48/ffffff/1e3a8a?text=${encodeURIComponent(altText)}`;

  return (
    <div className={`${sizeClass} rounded-[8px] bg-white border border-slate-200/90 shadow-xs px-2.5 py-1 flex items-center justify-center overflow-hidden`}>
      <img
        src={imgSrc}
        alt={altText}
        referrerPolicy="no-referrer"
        onError={() => setImgSrc(fallbackUrl)}
        className="max-w-full max-h-full w-auto h-auto object-contain"
      />
    </div>
  );
};

// Reusable Image with Fallback Component
const SafeImage = ({ src, alt, className, fallbackText }: { src: string; alt: string; className?: string; fallbackText?: string }) => {
  const [imgSrc, setImgSrc] = useState(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  const fallbackUrl = `https://placehold.co/320x185/1e3a8a/ffffff?text=${encodeURIComponent(fallbackText || alt)}`;

  return (
    <img
      src={imgSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgSrc(fallbackUrl)}
      className={className}
    />
  );
};

// Bento Grid Modal Component for Job Details (Preserves 3-Row Bento Grid Architecture & All Data)
const MilestoneDetailModal = ({ item, onClose }: { item: MilestoneItem | null; onClose: () => void }) => {
  if (!item) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="absolute inset-0 z-50 bg-[#0f1f47]/45 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center animate-fadeIn"
    >
      <div className="w-full h-full max-w-[1140px] max-h-[670px] bg-white/95 backdrop-blur-xl rounded-[16px] border border-white shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Top Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-200/80 flex items-center justify-between gap-4 bg-gradient-to-r from-slate-50 to-blue-50/60">
          <div className="flex items-center gap-3.5">
            <RectangularBrandLogo logoUrl={item.logoUrl} altText={item.subCompanies} sizeClass="w-[148px] h-[44px] shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[18px] sm:text-[20px] font-bold text-[#14234b]">
                  {item.company} {item.subCompanies}
                </h3>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: item.hexColor }}
                >
                  {item.cardYearLabel}
                </span>
              </div>
              <p className="text-[12.5px] text-[#3a4d7a] mt-0.5">
                {item.roleTitle} • {item.industry} • {item.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết"
            className="w-9 h-9 rounded-full bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 flex items-center justify-center shadow-sm transition-colors shrink-0 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Modal Scrollable Bento Grid Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 sm:p-6 space-y-5 text-[#16264d]">
          {/* Bento Grid 3-Row Layout (md:grid-cols-3, gap-4) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* ROW 1 - Cell 1 (2 Columns Span): Highlight & Philosophy */}
            <div className="md:col-span-2 rounded-[14px] p-5 bg-gradient-to-br from-[#0b66ff] to-[#1e3a8a] text-white relative overflow-hidden shadow-md flex flex-col justify-between">
              <div className="absolute -top-12 -right-12 w-44 h-44 bg-sky-300 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100 text-[11px] font-bold uppercase tracking-wider mb-2">
                  Dấu ấn &amp; Vai trò trọng tâm
                </div>
                <p className="text-[14px] leading-relaxed text-white/95">
                  {item.highlightText}
                </p>
              </div>
              <div className="relative z-10 mt-4 pt-3 border-t border-white/20 text-[12.5px] text-sky-100">
                <span className="font-bold text-white">Triết lý vận hành:</span> {item.philosophy}
              </div>
            </div>

            {/* ROW 1 - Cell 2 (1 Column): Quick Access Scale & Ecosystem */}
            <div className="rounded-[14px] p-5 bg-slate-50 border border-slate-200/90 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Quy mô &amp; Thông số
                </div>
                <div className="space-y-1.5 text-[12.5px]">
                  <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200/70">
                    <span className="text-slate-500">Giai đoạn: </span>
                    <span className="font-bold text-[#14234b]">{item.period} ({item.tenure})</span>
                  </div>
                  <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200/70">
                    <span className="text-slate-500">Nhân sự: </span>
                    <span className="font-bold text-[#0b66ff]">{item.scaleDesc}</span>
                  </div>
                  <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200/70">
                    <span className="text-slate-500">Địa điểm: </span>
                    <span className="font-bold text-[#14234b]">{item.location}</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Hệ sinh thái thương hiệu
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.ecosystemLogos.map((eco: EcosystemLogo, i: number) => (
                    <RectangularBrandLogo key={i} logoUrl={eco.src} altText={eco.name} sizeClass="w-[94px] h-[28px]" />
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 2 - 3 Equal Columns: Core Pillars (Intro) */}
            {item.intro.map((pillar: MilestoneIntro, idx: number) => (
              <div
                key={idx}
                className="rounded-[14px] p-4 bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="w-full h-20 rounded-[10px] overflow-hidden mb-3 bg-slate-100 relative">
                    <SafeImage
                      src={item.photos[idx]?.src || item.bannerUrl}
                      alt={pillar.title}
                      fallbackText={item.subCompanies}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-xs"
                      style={{ backgroundColor: item.hexColor }}
                    >
                      Trụ cột 0{idx + 1}
                    </span>
                  </div>
                  <h4 className="text-[14px] font-bold text-[#14234b] mb-1.5">{pillar.title}</h4>
                  <p className="text-[12.5px] text-[#283b6b] leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            ))}

            {/* ROW 3 - Cell 1 (Creative Glow Card): Core Tasks */}
            <div className="rounded-[14px] p-5 bg-gradient-to-br from-indigo-50 via-white to-blue-50 border border-blue-200/80 relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-28 h-28 bg-blue-400 rounded-full blur-2xl opacity-15 pointer-events-none"></div>
              <div className="relative z-10">
                <h4 className="text-[14px] font-bold text-[#0b66ff] mb-2.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0b66ff]"></span>
                  Nhiệm vụ trọng tâm
                </h4>
                <ul className="space-y-1.5 text-[12px] text-[#1c2e59] leading-snug">
                  {item.tasks.map((task: string, idx: number) => (
                    <li key={idx}>{task}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ROW 3 - Cell 2 (Timeline Progress Card): KPIs & SLA */}
            <div className="rounded-[14px] p-5 bg-[#14234b] text-white relative overflow-hidden shadow-md">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 to-purple-600/15 pointer-events-none"></div>
              <div className="relative z-10">
                <h4 className="text-[14px] font-bold text-sky-300 mb-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                  Chỉ số KPI &amp; Hiệu quả SLA
                </h4>
                <div className="space-y-3">
                  {item.kpis.map((kpi: MilestoneKpi, idx: number) => (
                    <div key={idx}>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="text-slate-200">{kpi.label}</span>
                        <span className="font-bold text-amber-300">{kpi.displayValue}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-sky-400 shrink-0"></div>
                        <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${kpi.percent}%`, backgroundColor: item.hexColor }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 3 - Cell 3 (Achievements & Projects Card) */}
            <div className="rounded-[14px] p-5 bg-gradient-to-br from-blue-600 to-indigo-800 text-white relative overflow-hidden shadow-md">
              <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-pink-400 rounded-full blur-2xl opacity-20 pointer-events-none"></div>
              <div className="relative z-10">
                <h4 className="text-[14px] font-bold text-amber-300 mb-2.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-300"></span>
                  Dự án &amp; Thành tựu tiêu biểu
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {item.projects.map((proj: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xs border border-white/20 text-[11.5px] font-medium text-white"
                    >
                      {proj}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Memory Photos Gallery */}
          <div className="pt-1">
            <h4 className="text-[13.5px] font-bold text-[#14234b] mb-2.5">
              Hình ảnh kỷ niệm công tác ({item.photos.length} ảnh)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {item.photos.map((photo: MilestonePhoto, idx: number) => (
                <div key={idx} className="rounded-[12px] overflow-hidden border border-slate-200 bg-slate-100 group">
                  <div className="aspect-[16/10] overflow-hidden">
                    <SafeImage
                      src={photo.src}
                      alt={photo.title}
                      fallbackText={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2 bg-white">
                    <div className="text-[11.5px] font-bold text-[#14234b] truncate">{photo.title}</div>
                    <div className="text-[10.5px] text-slate-500 truncate">{photo.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface ExperienceViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
  onNavigateTab?: (tabIndex: number) => void;
  activeKey?: string;
  onActiveKeyChange?: (key: string) => void;
  showJobCard?: boolean;
  onShowJobCardChange?: (show: boolean) => void;
  onOpenProjectFromJob?: (projectId?: string) => void;
}

export const ExperienceView: React.FC<ExperienceViewProps> = React.memo(({
  currentTheme = 'liquid-glass',
  onShowNotification,
  onNavigateTab,
  activeKey: activeKeyProp,
  onActiveKeyChange,
  showJobCard: showJobCardProp,
  onShowJobCardChange,
  onOpenProjectFromJob,
}) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const { isDark: themeIsDark } = useTheme();

  // Default active milestone: MoMo (index 5), window starts at index 3 (VED, Prudential, MoMo, Finviet)
  const [currentIndex, setCurrentIndex] = useState<number>(5);
  const [windowStart, setWindowStart] = useState<number>(3);
  const [modalMilestone, setModalMilestone] = useState<MilestoneItem | null>(null);
  const [activeNav, setActiveNav] = useState<string>("");

  // Inject Google Font 'Play' dynamically so Vietnamese diacritics render cleanly
  useEffect(() => {
    const linkId = "google-font-play";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Play:wght@400;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const totalMilestones = EXPERIENCE_MILESTONES.length;

  const navigateCard = useCallback(
    (direction: number) => {
      setCurrentIndex((prev) => (prev + direction + totalMilestones) % totalMilestones);
      setWindowStart((prev) => (prev + direction + totalMilestones) % totalMilestones);
    },
    [totalMilestones]
  );

  const handleCardClick = (index: number) => {
    if (currentIndex === index) {
      setModalMilestone(EXPERIENCE_MILESTONES[index]);
    } else {
      setCurrentIndex(index);
    }
  };

  const jumpToMilestone = (index: number) => {
    setCurrentIndex(index);
    const visible: number[] = [];
    for (let i = 0; i < 4; i++) {
      visible.push((windowStart + i) % totalMilestones);
    }
    if (!visible.includes(index)) {
      setWindowStart(index);
    }
  };

  // Keyboard navigation & Escape modal closing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalMilestone(null);
        return;
      }
      if (modalMilestone) return;
      if (e.key === "ArrowLeft") navigateCard(-1);
      if (e.key === "ArrowRight") navigateCard(1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalMilestone, navigateCard]);

  // Compute the 4 visible cards in the carousel
  const visibleIndices: number[] = [];
  for (let i = 0; i < 4; i++) {
    visibleIndices.push((windowStart + i) % totalMilestones);
  }

  const activeItem = EXPERIENCE_MILESTONES[currentIndex];

  return (
    <div
      style={{ fontFamily: "'Play', sans-serif" }}
      className="w-full h-full min-h-0 flex-1 p-4 bg-gradient-to-br from-[#c7dcff] via-[#dceaff] to-[#c9dfff] text-[#16264d] flex items-center justify-center overflow-x-hidden select-none box-border"
    >
      {/* Custom Scrollbar & Glass Card Utilities */}
      <style>{`
        .exp-card-glass {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.90) 0%, rgba(244, 248, 255, 0.82) 100%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1.5px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 14px 34px -10px rgba(30, 64, 135, 0.14), 0 4px 12px -2px rgba(30, 64, 135, 0.06);
          transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .exp-card-glass:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px -12px rgba(24, 78, 185, 0.18), 0 6px 16px -3px rgba(24, 78, 185, 0.08);
        }
        .exp-card-glass.active {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(242, 247, 255, 0.94) 100%);
          border: 2px solid #0b66ff;
          box-shadow: 0 18px 38px -10px rgba(11, 102, 255, 0.22), 0 0 0 1px rgba(11, 102, 255, 0.12);
        }
        .custom-scroll::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.4);
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(11, 102, 255, 0.35);
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(11, 102, 255, 0.6);
        }
      `}</style>

      {/* Main 1250x750 Rounded 14px Container Card */}
      <div
        className="w-[1250px] max-w-full lg:h-[750px] min-h-[750px] rounded-[14px] relative overflow-hidden flex flex-col justify-between bg-[#d4e5ff]"
        style={{
          boxShadow: "0 25px 60px -15px rgba(20, 45, 100, 0.22), 0 0 0 1.5px rgba(255, 255, 255, 0.85)"
        }}
      >
        {/* Single Full-bleed Background Image Layer shifted down so character's face is clearly visible */}
        <img
          src="https://i.postimg.cc/xTvdBHbY/Hinh-nen-trang-kinh-nghiem.png"
          alt="Hình nền thẻ chính"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_10%] pointer-events-none select-none z-0"
        />

        {/* Top Navigation / Status Header */}
        <header className="relative z-20 w-full px-5 sm:px-8 lg:px-10 pt-3.5 pb-1 flex flex-wrap items-center justify-between gap-4 text-[13px] sm:text-[14px] font-normal text-[#1b2d5b]">
          {/* Left Status: Date & Room Temp */}
          <div className="flex items-center gap-4 sm:gap-5">
            <span className="tracking-[-0.01em] font-bold">Thứ Sáu, 10 Thg 8</span>
            <div className="flex items-center gap-1.5 text-[#1b2d5b]/90">
              <svg className="w-4 h-4 text-[#1b2d5b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 12c-1.5-2.5-1-5.5 1-6.5s4.5.5 4 3-3 3.5-5 3.5z" />
                <path d="M12 12c2.5-1.5 5.5-1 6.5 1s-.5 4.5-3 4-3.5-3-3.5-5 z" />
                <path d="M12 12c1.5 2.5 1 5.5-1 6.5s-4.5-.5-4-3 3-3.5 5-3.5z" />
                <path d="M12 12c-2.5 1.5-5.5 1-6.5-1s.5-4.5 3-4 3.5 3 3.5 5z" />
                <circle cx="12" cy="12" r="1.3" fill="currentColor" />
              </svg>
              <span>22°, phòng khách</span>
            </div>
          </div>

          {/* Right Navigation Links */}
          <nav className="flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={() => {
                setActiveNav("stories");
                onShowNotification?.("Đã chọn mục Câu chuyện");
              }}
              className={`hover:text-[#0b66ff] transition-colors cursor-pointer ${activeNav === "stories" ? "text-[#0b66ff] font-bold" : ""}`}
            >
              Câu chuyện
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNav("schedule");
                onShowNotification?.("Đã chọn mục Lịch trình");
              }}
              className={`hover:text-[#0b66ff] transition-colors cursor-pointer ${activeNav === "schedule" ? "text-[#0b66ff] font-bold" : ""}`}
            >
              Lịch trình
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNav("habitat");
                onShowNotification?.("Đã chọn mục Không gian");
              }}
              className={`flex items-center gap-2 hover:text-[#0b66ff] transition-colors cursor-pointer ${activeNav === "habitat" ? "text-[#0b66ff] font-bold" : ""}`}
            >
              <span>Không gian</span>
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5z" />
                <path d="M9 17h6" />
              </svg>
            </button>
          </nav>
        </header>

        {/* Main Experience Cards Carousel Section */}
        <main className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-1 pb-1">
          <div className="relative flex items-center justify-center">
            {/* Left Carousel Navigation Arrow */}
            <button
              type="button"
              onClick={() => navigateCard(-1)}
              aria-label="Thẻ trước"
              className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1b2d5b] shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 mr-2.5 lg:mr-3 z-30 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            {/* 4 Visible Experience Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-4 w-full max-w-[1120px]">
              {visibleIndices.map((idx: number) => {
                const item = EXPERIENCE_MILESTONES[idx];
                const isActive = idx === currentIndex;

                return (
                  <article
                    key={item.key}
                    onClick={() => handleCardClick(idx)}
                    className={`exp-card-glass ${isActive ? "active" : ""} relative rounded-[16px] px-3.5 pt-2.5 pb-2.5 flex flex-col justify-between cursor-pointer`}
                  >
                    {/* Active Blue Checkmark Badge */}
                    {isActive && (
                      <div className="flex absolute top-2 right-2 w-5 h-5 rounded-full bg-[#0b66ff] text-white items-center justify-center shadow-md z-10">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                    )}

                    {/* Rectangular Brand Logo Box */}
                    <div className="flex items-center justify-center mb-1.5">
                      <RectangularBrandLogo
                        logoUrl={item.logoUrl}
                        altText={item.subCompanies}
                        sizeClass="w-[144px] h-[36px]"
                      />
                    </div>

                    {/* Company Name & Tagline */}
                    <div className="text-center mb-1.5">
                      <h2 className="text-[14px] font-bold text-[#14234b] leading-tight line-clamp-1">
                        {item.subCompanies}
                      </h2>
                      <p className="text-[10.5px] text-[#3a4d7a] mt-0.5 line-clamp-1">
                        {item.tag} • {item.company}
                      </p>
                    </div>

                    {/* Real Milestone Banner Image */}
                    <div className="w-full h-[94px] rounded-[9px] overflow-hidden relative shadow-inner mb-2 bg-slate-800">
                      <SafeImage
                        src={item.bannerUrl}
                        alt={item.subCompanies}
                        fallbackText={item.subCompanies}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/55 backdrop-blur-sm text-white text-[9.5px] font-bold">
                        {item.tenure}
                      </span>
                    </div>

                    {/* Metadata Details */}
                    <ul className="space-y-1 text-[11px] text-[#1c2e59] mt-auto">
                      <li className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-[#0b66ff] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span className="font-bold line-clamp-1">{item.period}</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-[#0b66ff] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                        <span className="font-medium line-clamp-1">{item.roleTitle}</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-[#0b66ff] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span className="line-clamp-1">Quản lý: {item.scaleDesc}</span>
                      </li>
                    </ul>
                  </article>
                );
              })}
            </div>

            {/* Right Carousel Navigation Arrow */}
            <button
              type="button"
              onClick={() => navigateCard(1)}
              aria-label="Thẻ tiếp theo"
              className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1b2d5b] shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 ml-2.5 lg:ml-3 z-30 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>

          {/* Carousel Pagination Dots (8 Milestones) & Mobile Controls */}
          <div className="flex items-center justify-center gap-3 mt-1.5">
            <button
              type="button"
              onClick={() => navigateCard(-1)}
              aria-label="Trước"
              className="flex md:hidden items-center justify-center w-8 h-8 rounded-full bg-white/90 text-[#1b2d5b] shadow-sm cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            <div className="flex items-center gap-1.5 bg-white/55 backdrop-blur-md px-3 py-1 rounded-full border border-white/80 shadow-sm">
              {EXPERIENCE_MILESTONES.map((item: MilestoneItem, idx: number) => {
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => jumpToMilestone(idx)}
                    title={`${item.subCompanies} (${item.period})`}
                    className={`${
                      isCurrent ? "w-5 h-2 bg-[#0b66ff]" : "w-2 h-2 bg-[#1b2d5b]/30 hover:bg-[#1b2d5b]/60"
                    } rounded-full transition-all duration-300 cursor-pointer`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigateCard(1)}
              aria-label="Sau"
              className="flex md:hidden items-center justify-center w-8 h-8 rounded-full bg-white/90 text-[#1b2d5b] shadow-sm cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </main>

        {/* Bottom Hero Section: Kinh Nghiệm Làm Việc Typography & Active Milestone Quick Bar */}
        <section className="relative z-10 w-full mt-auto flex-1 pointer-events-none">
          <div className="relative lg:absolute lg:left-11 lg:bottom-16 z-30 px-6 sm:px-10 lg:px-0 pb-6 lg:pb-0 pointer-events-auto">
            {/* Colorful Rounded Square App Badge */}
            <div
              className="w-9 h-9 rounded-[10px] mb-2 shadow-md overflow-hidden relative flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #2563eb 0%, #6366f1 48%, #d946ef 100%)" }}
            >
              <div
                className="w-full h-full opacity-40"
                style={{ background: "linear-gradient(45deg, transparent 45%, rgba(255,255,255,0.65) 55%, transparent 65%)" }}
              />
            </div>

            <h1 className="text-[28px] sm:text-[34px] lg:text-[36px] font-bold text-[#16264d] tracking-[-0.02em] leading-[1.15]">
              Kinh Nghiệm Làm Việc
            </h1>
            <p className="text-[14px] sm:text-[15.5px] text-[#283b6b] font-normal mt-1 tracking-[-0.01em]">
              Hành Trình Phát Triển &amp; Thành Công (2002 – 2026+)
            </p>

            {/* Quick Action Button to Open Full Bento Grid Milestone Details */}
            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setModalMilestone(activeItem)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-[#0b66ff] text-[12.5px] font-bold shadow-md border border-white transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              >
                <span>
                  Xem chi tiết: {activeItem.subCompanies} ({activeItem.period})
                </span>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Glassmorphic Bento Grid Milestone Detail Modal */}
        <MilestoneDetailModal
          item={modalMilestone}
          onClose={() => setModalMilestone(null)}
        />
      </div>
    </div>
  );
});

export default ExperienceView;
