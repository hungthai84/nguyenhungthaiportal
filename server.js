// server.ts
import dotenv from "dotenv";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { GoogleGenAI } from "@google/genai";

// src/data/aiSampleQuestions.ts
var RAW_CATEGORIES = [
  {
    id: "cat-1-personal-intro",
    code: "1",
    title: "Gi\u1EDBi thi\u1EC7u c\xE1 nh\xE2n",
    description: "Xu\u1EA5t ph\xE1t \u0111i\u1EC3m ngh\u1EC1 nghi\u1EC7p, h\xE0nh tr\xECnh 22+ n\u0103m v\xE0 h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c",
    descriptionEn: "Career origin, 22+ year journey, and capability portfolio",
    icon: "user",
    color: "#EC7D21",
    questions: [
      {
        number: 1,
        title: "1. Gi\u1EDBi thi\u1EC7u b\u1EA3n th\xE2n & H\xE0nh tr\xECnh 22 n\u0103m",
        question: "Ch\xE0o anh Nguy\u1EC5n H\xF9ng Th\xE1i, anh c\xF3 th\u1EC3 gi\u1EDBi thi\u1EC7u ng\u1EAFn g\u1ECDn v\u1EC1 b\u1EA3n th\xE2n c\u0169ng nh\u01B0 h\xE0nh tr\xECnh 22 n\u0103m trong l\u0129nh v\u1EF1c ch\u0103m s\xF3c kh\xE1ch h\xE0ng c\u1EE7a m\xECnh kh\xF4ng?",
        answer: "Anh Nguy\u1EC5n H\xF9ng Th\xE1i (sinh n\u0103m 1984) l\xE0 m\u1ED9t chuy\xEAn gia th\u1EF1c chi\u1EBFn d\xE0y d\u1EB7n v\u1EDBi h\u01A1n 22 n\u0103m kinh nghi\u1EC7m trong ng\xE0nh d\u1ECBch v\u1EE5 v\xE0 tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng. B\u1EAFt \u0111\u1EA7u t\u1EEB n\u0103m 2002, anh \u0111\xE3 n\u1ED7 l\u1EF1c \u0111i l\xEAn t\u1EEB v\u1ECB tr\xED nh\xE2n vi\xEAn t\u1ED5ng \u0111\xE0i th\u1EBF h\u1EC7 \u0111\u1EA7u \u0111\u1EC3 ti\u1EBFn t\u1EDBi c\xE1c c\u1EA5p b\u1EADc qu\u1EA3n l\xFD t\u1EA1i nhi\u1EC1u t\u1EADp \u0111o\xE0n l\u1EDBn."
      },
      {
        number: 2,
        title: "2. L\xFD do g\u1EAFn b\xF3 v\u1EDBi ngh\u1EC1 CSKH",
        question: "\u0110i\u1EC1u g\xEC khi\u1EBFn anh g\u1EAFn b\xF3 l\xE2u d\xE0i v\u1EDBi l\u0129nh v\u1EF1c ch\u0103m s\xF3c kh\xE1ch h\xE0ng \u0111\u1EBFn v\u1EADy?",
        answer: "Anh H\xF9ng Th\xE1i lu\xF4n c\xF3 ni\u1EC1m \u0111am m\xEA s\xE2u s\u1EAFc v\u1EDBi ngh\u1EC1 v\xEC tr\xE2n tr\u1ECDng t\u1EEBng l\u1EDDi c\u1EA3m \u01A1n t\u1EEB ng\u01B0\u1EDDi d\xF9ng. V\u1EDBi anh, ngay c\u1EA3 nh\u1EEFng b\xE0i h\u1ECDc t\u1EEB c\xE1c kh\xE1ch h\xE0ng ch\u01B0a h\xE0i l\xF2ng \u0111\u1EC1u l\xE0 c\u01A1 h\u1ED9i qu\xFD gi\xE1 \u0111\u1EC3 th\u1EA5u hi\u1EC3u, t\u1EF1 s\u1EEDa m\xECnh v\xE0 ki\u1EBFn t\u1EA1o n\xEAn c\xE1c tr\u1EA3i nghi\u1EC7m ch\u1EA1m \u0111\u1EBFn tr\xE1i tim."
      },
      {
        number: 3,
        title: "3. Th\xE0nh t\u1EF1u t\u1EF1 h\xE0o nh\u1EA5t s\u1EF1 nghi\u1EC7p",
        question: "Th\xE0nh t\u1EF1u n\xE0o anh c\u1EA3m th\u1EA5y t\u1EF1 h\xE0o nh\u1EA5t trong s\u1EF1 nghi\u1EC7p c\u1EE7a m\xECnh?",
        answer: "Th\xE0nh t\u1EF1u m\xE0 anh H\xF9ng Th\xE1i t\u1EF1 h\xE0o nh\u1EA5t kh\xF4ng ch\u1EC9 l\xE0 tr\u1EF1c ti\u1EBFp gi\u1EA3i quy\u1EBFt c\xE1c khi\u1EBFu n\u1EA1i kh\xF3, m\xE0 l\xE0 kh\u1EA3 n\u0103ng thi\u1EBFt l\u1EADp v\xE0 chu\u1EA9n h\xF3a th\xE0nh c\xF4ng 100% quy tr\xECnh h\u1EC7 th\u1ED1ng t\u1EA1i m\u1ECDi \u0111\u01A1n v\u1ECB t\u1EEBng \u0111i qua. M\u1EE5c ti\xEAu t\u1ED1i cao c\u1EE7a anh l\xE0 x\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng v\u1EEFng ch\u1EAFc nh\u1EB1m chuy\u1EC3n giao n\u0103ng l\u1EF1c, gi\xFAp \u0111\u1ED9i ng\u0169 c\u1EA5p d\u01B0\u1EDBi v\u1EADn h\xE0nh hi\u1EC7u qu\u1EA3 h\u01A1n c\u1EA3 ch\xEDnh m\xECnh."
      },
      {
        number: 4,
        title: "4. S\u1EF1 \u0111a d\u1EA1ng c\xE1c l\u0129nh v\u1EF1c ho\u1EA1t \u0111\u1ED9ng",
        question: "C\xE1c l\u0129nh v\u1EF1c ng\xE0nh ngh\u1EC1 anh t\u1EEBng tham gia v\xE0 tr\u1EA3i nghi\u1EC7m \u0111a d\u1EA1ng nh\u01B0 th\u1EBF n\xE0o?",
        answer: "Kinh nghi\u1EC7m c\u1EE7a anh H\xF9ng Th\xE1i v\xF4 c\xF9ng \u0111a d\u1EA1ng, tr\u1EA3i d\xE0i qua 5 m\xF4 h\xECnh v\u1EADn h\xE0nh: Vi\u1EC5n th\xF4ng (MobiFone, V247, LBC HTVC); Tr\xF2 ch\u01A1i tr\u1EF1c tuy\u1EBFn & Gi\u1EA3i tr\xED c\xF4ng ngh\u1EC7 (Garena/VED); Th\u01B0\u01A1ng m\u1EA1i \u0111i\u1EC7n t\u1EED (Shopee); B\u1EA3o hi\u1EC3m nh\xE2n th\u1ECD (Prudential Vietnam); v\xE0 T\xE0i ch\xEDnh s\u1ED1 & V\xED \u0111i\u1EC7n t\u1EED (MoMo, Finviet)."
      },
      {
        number: 5,
        title: "5. K\xEAnh tra c\u1EE9u h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c",
        question: "N\u1EBFu mu\u1ED1n t\xECm hi\u1EC3u th\xEAm v\u1EC1 anh (CV/H\u1ED3 s\u01A1 n\u0103ng l\u1EF1c), ch\xFAng t\xF4i c\xF3 th\u1EC3 xem \u1EDF \u0111\xE2u?",
        answer: "To\xE0n b\u1ED9 h\u1EC7 sinh th\xE1i th\xF4ng tin c\u1EE7a anh H\xF9ng Th\xE1i \u0111\u01B0\u1EE3c \u0111\u1ED3ng b\u1ED9 c\xF4ng khai t\u1EA1i: Trang th\xF4ng tin n\u0103ng l\u1EF1c c\xE1 nh\xE2n nguyenhungthai.powerservice.one, Th\u01B0 m\u1EE5c l\u01B0u tr\u1EEF H\u1ED3 s\u01A1 n\u0103ng l\u1EF1c tr\xEAn Google Drive v\xE0 m\u1EA1ng x\xE3 h\u1ED9i LinkedIn Nguy\u1EC5n H\xF9ng Th\xE1i."
      }
    ]
  },
  {
    id: "cat-2-vision-strategy",
    code: "2",
    title: "T\u1EA7m nh\xECn & Chi\u1EBFn l\u01B0\u1EE3c",
    description: "Chi\u1EBFn l\u01B0\u1EE3c CX, l\u1ED9 tr\xECnh thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng v\xE0 b\u1ED9 ch\u1EC9 s\u1ED1 th\xE0nh c\xF4ng",
    descriptionEn: "CX strategy, system roadmap, and core performance metrics",
    icon: "target",
    color: "#E64C72",
    questions: [
      {
        number: 6,
        title: "6. M\xF4 t\u1EA3 chi\u1EBFn l\u01B0\u1EE3c ch\u0103m s\xF3c kh\xE1ch h\xE0ng",
        question: "Anh h\xE3y m\xF4 t\u1EA3 m\u1ED9t chi\u1EBFn l\u01B0\u1EE3c ch\u0103m s\xF3c kh\xE1ch h\xE0ng th\xE0nh c\xF4ng m\xE0 anh t\u1EEBng tri\u1EC3n khai?",
        answer: "T\u1EA1i V\xED \u0111i\u1EC7n t\u1EED MoMo (2018\u20132021), khi ng\u01B0\u1EDDi d\xF9ng b\xF9ng n\u1ED5 g\xE2y qu\xE1 t\u1EA3i, anh H\xF9ng Th\xE1i \u0111\xE3 d\u1EABn d\u1EAFt d\u1EF1 \xE1n t\xE1i c\u1EA5u tr\xFAc h\u1EC7 th\u1ED1ng qu\u1EA3n tr\u1ECB quan h\u1EC7 kh\xE1ch h\xE0ng \u0111a k\xEAnh, th\xE0nh l\u1EADp trung t\xE2m h\u1ED7 tr\u1EE3 t\u1EADp trung v\xE0 h\u1EE3p t\xE1c thu\xEA ngo\xE0i v\u1EADn h\xE0nh. K\u1EBFt qu\u1EA3 l\xE0 anh \u0111\xE3 chu\u1EA9n h\xF3a 100% quy tr\xECnh v\u1EADn h\xE0nh v\xE0 n\xE2ng t\u1EF7 l\u1EC7 h\u1ED7 tr\u1EE3 c\u1ED9ng \u0111\u1ED3ng \u1ED5n \u0111\u1ECBnh l\xEAn 80%."
      },
      {
        number: 7,
        title: "7. Vai tr\xF2 CSKH trong v\xF2ng \u0111\u1EDDi kh\xE1ch h\xE0ng",
        question: "Theo anh, ch\u0103m s\xF3c kh\xE1ch h\xE0ng \u0111\xF3ng vai tr\xF2 g\xEC trong to\xE0n b\u1ED9 v\xF2ng \u0111\u1EDDi kh\xE1ch h\xE0ng?",
        answer: 'Anh H\xF9ng Th\xE1i quan ni\u1EC7m b\u1ED9 ph\u1EADn n\xE0y kh\xF4ng \u0111\u01A1n thu\u1EA7n l\xE0m nhi\u1EC7m v\u1EE5 "gi\u1EA3i quy\u1EBFt h\u1EADu qu\u1EA3". Vai tr\xF2 c\u1ED1t l\xF5i l\xE0 xu\u1EA5t hi\u1EC7n t\u1EA1i m\u1ECDi \u0111i\u1EC3m ch\u1EA1m \u0111\u1EC3 gi\u1EEF nh\u1ECBp \u0111\u1ED9 h\xE0i l\xF2ng, d\u1ECBch chuy\u1EC3n ng\u01B0\u1EDDi d\xF9ng t\u1EEB tr\u1EA1ng th\xE1i "s\u1EED d\u1EE5ng s\u1EA3n ph\u1EA9m" sang "tin t\u01B0\u1EDFng doanh nghi\u1EC7p".'
      },
      {
        number: 8,
        title: "8. L\u1ED9 tr\xECnh x\xE2y d\u1EF1ng l\u1EA1i h\u1EC7 th\u1ED1ng CSKH",
        question: "N\u1EBFu \u0111\u01B0\u1EE3c x\xE2y l\u1EA1i h\u1EC7 th\u1ED1ng CSKH t\u1EEB \u0111\u1EA7u, anh s\u1EBD b\u1EAFt \u0111\u1EA7u t\u1EEB \u0111\xE2u?",
        answer: "Anh H\xF9ng Th\xE1i tu\xE2n th\u1EE7 l\u1ED9 tr\xECnh 3 giai \u0111o\u1EA1n: (1) B\u1EAFt \u0111\u1EA7u t\u1EEB Quy tr\xECnh & Con ng\u01B0\u1EDDi \u0111\u1EC3 thi\u1EBFt l\u1EADp c\u01A1 c\u1EA5u chu\u1EA9n; (2) \u0110\u01B0a C\xF4ng ngh\u1EC7 & D\u1EEF li\u1EC7u v\xE0o \u0111\u1EC3 \u0111\u1ED3ng b\u1ED9; (3) T\u1ED1i \u01B0u & T\u1EF1 \u0111\u1ED9ng h\xF3a th\xF4ng qua AI."
      },
      {
        number: 9,
        title: "9. Y\u1EBFu t\u1ED1 quan tr\u1ECDng nh\u1EA5t khi x\xE2y d\u1EF1ng ph\xF2ng CSKH",
        question: "Theo anh, y\u1EBFu t\u1ED1 quan tr\u1ECDng nh\u1EA5t khi x\xE2y d\u1EF1ng ph\xF2ng CSKH l\xE0 g\xEC?",
        answer: 'Y\u1EBFu t\u1ED1 ti\xEAn quy\u1EBFt theo anh H\xF9ng Th\xE1i l\xE0 s\u1EF1 c\xE2n b\u1EB1ng h\xE0i h\xF2a gi\u1EEFa "X\u01B0\u01A1ng s\u01B0\u1EDDn" Quy tr\xECnh ch\u1EAFc ch\u1EAFn v\xE0 "Tr\xE1i tim" Th\u1EA5u c\u1EA3m c\u1EE7a con ng\u01B0\u1EDDi.'
      },
      {
        number: 10,
        title: "10. B\u1ED9 ch\u1EC9 s\u1ED1 \u0111o l\u01B0\u1EDDng th\xE0nh c\xF4ng",
        question: "Nh\u1EEFng ch\u1EC9 s\u1ED1 th\xE0nh c\xF4ng n\xE0o anh \u0111\u1EB7c bi\u1EC7t quan t\xE2m trong c\xE1c chi\u1EBFn l\u01B0\u1EE3c c\u1EE7a m\xECnh?",
        answer: "Anh H\xF9ng Th\xE1i qu\u1EA3n tr\u1ECB hi\u1EC7u su\u1EA5t d\u1EF1a tr\xEAn vi\u1EC7c c\xE2n b\u1EB1ng gi\u1EEFa nh\xF3m ch\u1EC9 s\u1ED1 tr\u1EA3i nghi\u1EC7m c\u1EA3m x\xFAc (CSAT, NPS, CES) v\xE0 nh\xF3m hi\u1EC7u qu\u1EA3 v\u1EADn h\xE0nh (FCR, SLA, AHT)."
      },
      {
        number: 11,
        title: "11. H\u1EC7 sinh th\xE1i CSKH l\xFD t\u01B0\u1EDFng t\u01B0\u01A1ng lai",
        question: "Anh h\xECnh dung th\u1EBF n\xE0o v\u1EC1 m\u1ED9t \u201Ch\u1EC7 sinh th\xE1i CSKH l\xFD t\u01B0\u1EDFng\u201D trong 3\u20135 n\u0103m t\u1EDBi?",
        answer: 'Anh H\xF9ng Th\xE1i h\xECnh dung v\u1EC1 m\u1ED9t h\u1EC7 sinh th\xE1i "Kh\xF4ng ma s\xE1t". T\u1EA1i \u0111\xF3, tr\xED tu\u1EC7 nh\xE2n t\u1EA1o v\xE0 d\u1EEF li\u1EC7u l\u1EDBn gi\xFAp doanh nghi\u1EC7p d\u1EF1 \u0111o\xE1n v\u1EA5n \u0111\u1EC1 \u0111\u1EC3 h\u1ED7 tr\u1EE3 ch\u1EE7 \u0111\u1ED9ng, nh\u01B0\u1EDDng kh\xF4ng gian k\u1EBFt n\u1ED1i con ng\u01B0\u1EDDi cho c\xE1c t\u01B0\u01A1ng t\xE1c th\u1EA5u c\u1EA3m chuy\xEAn s\xE2u.'
      }
    ]
  },
  {
    id: "cat-3-management-training",
    code: "3",
    title: "Qu\u1EA3n l\xFD & \u0110\xE0o t\u1EA1o",
    description: "Quy m\xF4 nh\xE2n s\u1EF1, phong c\xE1ch d\u1EABn d\u1EAFt, coaching v\xE0 l\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn",
    descriptionEn: "Team scale, leadership style, coaching, and career paths",
    icon: "users",
    color: "#1480C0",
    questions: [
      {
        number: 12,
        title: "12. Quy m\xF4 qu\u1EA3n l\xFD nh\xE2n s\u1EF1",
        question: "Anh t\u1EEBng qu\u1EA3n l\xFD \u0111\u1ED9i ng\u0169 bao nhi\xEAu nh\xE2n s\u1EF1, v\u1EDBi nh\u1EEFng c\u1EA5p \u0111\u1ED9 n\xE0o?",
        answer: "Quy m\xF4 nh\xE2n s\u1EF1 l\u1EDBn nh\u1EA5t anh H\xF9ng Th\xE1i t\u1EEBng \u0111i\u1EC1u h\xE0nh l\xE0 130 ng\u01B0\u1EDDi t\u1EA1i Garena (chi ti\u1EBFt 129 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp) v\xE0 60 ng\u01B0\u1EDDi n\u1ED9i b\u1ED9 t\u1EA1i MoMo (c\xF9ng h\xE0ng tr\u0103m nh\xE2n s\u1EF1 BPO), bao g\u1ED3m \u0111\u1EE7 c\xE1c c\u1EA5p b\u1EADc t\u1EEB nh\xE2n vi\xEAn \u0111\u1EBFn qu\u1EA3n l\xFD c\u1EA5p trung."
      },
      {
        number: 13,
        title: "13. Phong c\xE1ch l\xE3nh \u0111\u1EA1o",
        question: "Phong c\xE1ch l\xE3nh \u0111\u1EA1o c\u1EE7a anh l\xE0 g\xEC?",
        answer: "Phong c\xE1ch ch\u1EE7 \u0111\u1EA1o c\u1EE7a anh H\xF9ng Th\xE1i l\xE0 \u0110\u1ED3ng h\xE0nh v\xE0 d\u1EABn d\u1EAFt. Anh t\u1EADp trung x\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng v\u1EEFng ch\u1EAFc \u0111\u1EC3 trao quy\u1EC1n, chuy\u1EC3n giao n\u0103ng l\u1EF1c thay v\xEC qu\u1EA3n l\xFD vi m\xF4."
      },
      {
        number: 14,
        title: "14. \u01AFu ti\xEAn h\xE0ng \u0111\u1EA7u khi x\xE2y d\u1EF1ng \u0111\u1ED9i nh\xF3m",
        question: "Khi x\xE2y d\u1EF1ng \u0111\u1ED9i nh\xF3m, anh \u01B0u ti\xEAn \u0111i\u1EC1u g\xEC nh\u1EA5t: k\u1EF9 n\u0103ng, th\xE1i \u0111\u1ED9 hay v\u0103n h\xF3a d\u1ECBch v\u1EE5?",
        answer: "Th\xE1i \u0111\u1ED9 v\xE0 T\u01B0 duy d\u1ECBch v\u1EE5 lu\xF4n l\xE0 \u01B0u ti\xEAn h\xE0ng \u0111\u1EA7u c\u1EE7a anh H\xF9ng Th\xE1i. K\u1EF9 n\u0103ng chuy\xEAn m\xF4n c\xF3 th\u1EC3 \u0111\xE0o t\u1EA1o, nh\u01B0ng s\u1EF1 \u0111\u1ED3ng c\u1EA3m ch\xE2n th\xE0nh l\xE0 \u0111i\u1EC1u ki\u1EC7n ti\xEAn quy\u1EBFt."
      },
      {
        number: 15,
        title: "15. Ph\u01B0\u01A1ng ph\xE1p x\u1EED l\xFD khi nh\xE2n vi\xEAn b\u1ECB ph\xE0n n\xE0n",
        question: "Anh x\u1EED l\xFD ra sao khi nh\xE2n vi\xEAn b\u1ECB kh\xE1ch h\xE0ng ph\xE0n n\xE0n?",
        answer: "Anh H\xF9ng Th\xE1i s\u1EBD r\xE0 so\xE1t l\u1EA1i d\u1EEF li\u1EC7u cu\u1ED9c g\u1ECDi \u0111\u1EC3 ph\xE2n t\xEDch nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5, \u0111\u01B0a ra ph\u1EA3n h\u1ED3i x\xE2y d\u1EF1ng \u0111\u1EC3 hu\u1EA5n luy\u1EC7n l\u1EA1i nh\xE2n vi\xEAn, \u0111\u1ED3ng th\u1EDDi v\xE1 c\xE1c l\u1ED7 h\u1ED5ng quy tr\xECnh v\u1EADn h\xE0nh."
      },
      {
        number: 16,
        title: "16. L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn nh\xE2n s\u1EF1",
        question: "Anh c\xF3 kinh nghi\u1EC7m thi\u1EBFt k\u1EBF l\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn cho ph\xF2ng CSKH kh\xF4ng?",
        answer: "C\xF3, anh H\xF9ng Th\xE1i \u0111\xE3 x\xE2y d\u1EF1ng Khung n\u0103ng l\u1EF1c chia 3 nh\xE1nh minh b\u1EA1ch: N\u0103ng l\u1EF1c chuy\xEAn m\xF4n, N\u0103ng l\u1EF1c l\xE3nh \u0111\u1EA1o v\xE0 N\u0103ng l\u1EF1c li\xEAn ng\xE0nh."
      },
      {
        number: 17,
        title: "17. Ph\u01B0\u01A1ng ph\xE1p truy\u1EC1n \u0111\u1ED9ng l\u1EF1c cho \u0111\u1ED9i ng\u0169",
        question: "V\u1EDBi vai tr\xF2 l\xE3nh \u0111\u1EA1o, anh th\u01B0\u1EDDng truy\u1EC1n \u0111\u1ED9ng l\u1EF1c cho \u0111\u1ED9i ng\u0169 b\u1EB1ng c\xE1ch n\xE0o?",
        answer: 'Anh H\xF9ng Th\xE1i \u0111\u1ECBnh v\u1ECB b\u1ED9 ph\u1EADn c\u1EE7a m\xECnh l\xE0 "trung t\xE2m t\u1EA1o ra gi\xE1 tr\u1ECB" cho doanh nghi\u1EC7p ch\u1EE9 kh\xF4ng ph\u1EA3i n\u01A1i ti\xEAu t\u1ED1n chi ph\xED, gi\xFAp nh\xE2n vi\xEAn lu\xF4n t\u1EF1 h\xE0o khi gi\u1EA3i quy\u1EBFt kh\xF3 kh\u0103n cho kh\xE1ch h\xE0ng.'
      }
    ]
  },
  {
    id: "cat-4-situation-crisis",
    code: "4",
    title: "T\xECnh hu\u1ED1ng & Kh\u1EE7ng ho\u1EA3ng",
    description: "X\u1EED l\xFD s\u1EF1 c\u1ED1 di\u1EC7n r\u1ED9ng theo STAR, kh\xE1ch h\xE0ng VIP v\xE0 nguy\xEAn t\u1EAFc \u0111\u1ECF",
    descriptionEn: "STAR crisis handling, VIP escalations, and red-line principles",
    icon: "shield-alert",
    color: "#0D9488",
    questions: [
      {
        number: 18,
        title: "18. Kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5 t\u1EA1i MoMo theo m\xF4 h\xECnh STAR",
        question: "Anh t\u1EEBng x\u1EED l\xFD m\u1ED9t cu\u1ED9c kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5 t\u1EA1i MoMo theo m\xF4 h\xECnh STAR nh\u01B0 th\u1EBF n\xE0o?",
        answer: "T\xECnh hu\u1ED1ng (Situation): H\u1EC7 th\u1ED1ng v\xED MoMo g\u1EB7p l\u1ED7i di\u1EC7n r\u1ED9ng khi\u1EBFn l\u01B0\u1EE3ng y\xEAu c\u1EA7u t\u0103ng \u0111\u1ED9t bi\u1EBFn. Nhi\u1EC7m v\u1EE5 (Task): Gi\u1EA3i t\u1ECFa \xE1p l\u1EF1c t\u1ED5ng \u0111\xE0i v\xE0 gi\u1EEF v\u1EEFng uy t\xEDn th\u01B0\u01A1ng hi\u1EC7u. H\xE0nh \u0111\u1ED9ng (Action): K\xEDch ho\u1EA1t k\u1ECBch b\u1EA3n kh\u1EA9n c\u1EA5p li\xEAn ph\xF2ng ban v\xE0 tri\u1EC3n khai truy\u1EC1n th\xF4ng \u0111a k\xEAnh minh b\u1EA1ch. K\u1EBFt qu\u1EA3 (Result): Gi\u1EA3m 70% cu\u1ED9c g\u1ECDi ch\u1EDD v\xE0 gi\u1EEF ch\xE2n ng\u01B0\u1EDDi d\xF9ng \u1ED5n \u0111\u1ECBnh."
      },
      {
        number: 19,
        title: "19. T\xECnh hu\u1ED1ng \xE1p l\u1EF1c nh\u1EA5t t\u1EEBng x\u1EED l\xFD",
        question: "T\xECnh hu\u1ED1ng \xE1p l\u1EF1c nh\u1EA5t anh t\u1EEBng x\u1EED l\xFD l\xE0 g\xEC?",
        answer: "\u0110\xF3 l\xE0 tr\u1EF1c ti\u1EBFp \u0111\u1ED1i m\u1EB7t v\xE0 x\u1EED l\xFD c\xE1c khi\u1EBFu n\u1EA1i tranh ch\u1EA5p ph\u1EE9c t\u1EA1p gi\u1EEFa ng\u01B0\u1EDDi mua \u2013 ng\u01B0\u1EDDi b\xE1n, \u0111i k\xE8m ki\u1EC3m so\xE1t r\u1EE7i ro gian l\u1EADn t\xE0i ch\xEDnh t\u1EA1i c\xE1c \u0111\u01A1n v\u1ECB quy m\xF4 l\u1EDBn."
      },
      {
        number: 20,
        title: "20. X\u1EED l\xFD khi kh\xE1ch h\xE0ng VIP t\u1EE9c gi\u1EADn",
        question: "Khi kh\xE1ch h\xE0ng VIP t\u1EE9c gi\u1EADn y\xEAu c\u1EA7u g\u1EB7p c\u1EA5p cao, anh gi\u1EA3i quy\u1EBFt ra sao?",
        answer: "Anh H\xF9ng Th\xE1i \xE1p d\u1EE5ng quy tr\xECnh 3 b\u01B0\u1EDBc: L\u1EAFng nghe c\u1EA7u th\u1ECB, xu\u1EA5t hi\u1EC7n tr\u1EF1c ti\u1EBFp kh\u1EB3ng \u0111\u1ECBnh th\u1EA9m quy\u1EC1n v\xE0 \u0111\u01B0a ra gi\u1EA3i ph\xE1p \u0111\u1EB7c c\xE1ch trong khung r\u1EE7i ro cho ph\xE9p."
      },
      {
        number: 21,
        title: "21. Truy\u1EC1n th\xF4ng khi h\u1EC7 th\u1ED1ng l\u1ED7i di\u1EC7n r\u1ED9ng",
        question: "Trong tr\u01B0\u1EDDng h\u1EE3p h\u1EC7 th\u1ED1ng l\u1ED7i di\u1EC7n r\u1ED9ng, anh truy\u1EC1n th\xF4ng th\u1EBF n\xE0o?",
        answer: "Anh ch\u1EE7 \u0111\u1ED9ng tri\u1EC3n khai truy\u1EC1n th\xF4ng \u0111a k\xEAnh minh b\u1EA1ch, kh\xF4ng tr\u1ED1n tr\xE1nh tr\xE1ch nhi\u1EC7m v\xE0 ph\u1ED1i h\u1EE3p ch\u1EB7t ch\u1EBD v\u1EDBi ph\xF2ng k\u1EF9 thu\u1EADt \u0111\u1EC3 c\u1EADp nh\u1EADt ti\u1EBFn \u0111\u1ED9 kh\u1EAFc ph\u1EE5c."
      },
      {
        number: 22,
        title: '22. Nguy\xEAn t\u1EAFc "\u0111\u1ECF" khi m\xE2u thu\u1EABn gay g\u1EAFt',
        question: 'Nguy\xEAn t\u1EAFc "\u0111\u1ECF" anh lu\xF4n tu\xE2n th\u1EE7 khi c\xF3 m\xE2u thu\u1EABn gay g\u1EAFt v\u1EDBi kh\xE1ch h\xE0ng l\xE0 g\xEC?',
        answer: 'Nguy\xEAn t\u1EAFc "\u0111\u1ECF" c\u1EE7a anh H\xF9ng Th\xE1i l\xE0: "Kh\xF4ng tranh lu\u1EADn \u0111\xFAng sai \u2013 T\u1EADp trung v\xE0o gi\u1EA3i ph\xE1p".'
      },
      {
        number: 23,
        title: "23. B\xE0i h\u1ECDc l\u1EDBn nh\u1EA5t t\u1EEB kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5",
        question: "B\xE0i h\u1ECDc l\u1EDBn nh\u1EA5t anh r\xFAt ra t\u1EEB s\u1EF1 c\u1ED1 kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5?",
        answer: "Anh H\xF9ng Th\xE1i \u0111\xFAc k\u1EBFt: Quy tr\xECnh t\u1ED1t ch\u1EC9 l\xE0 \u0111i\u1EC3m kh\u1EDFi \u0111\u1EA7u, s\u1EF1 th\u1EA5u c\u1EA3m k\u1ECBp th\u1EDDi m\u1EDBi l\xE0 th\u1EE9 c\u1EE9u v\xE3n \u0111\u01B0\u1EE3c m\u1ED1i quan h\u1EC7."
      }
    ]
  },
  {
    id: "cat-5-tech-process",
    code: "5",
    title: "C\xF4ng ngh\u1EC7 & Quy tr\xECnh",
    description: "Tri\u1EC3n khai CRM, chuy\u1EC3n \u0111\u1ED5i s\u1ED1 v\xE0 d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng t\u1EADp trung",
    descriptionEn: "CRM systems, digital transformation, and Single Source of Truth",
    icon: "database",
    color: "#3BB8E6",
    questions: [
      {
        number: 24,
        title: "24. Kinh nghi\u1EC7m tri\u1EC3n khai h\u1EC7 th\u1ED1ng qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u",
        question: "Anh t\u1EEBng tri\u1EC3n khai ho\u1EB7c c\u1EA3i ti\u1EBFn h\u1EC7 th\u1ED1ng qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u n\xE0o?",
        answer: "Anh H\xF9ng Th\xE1i c\xF3 kinh nghi\u1EC7m v\u1EADn h\xE0nh c\xE1c h\u1EC7 th\u1ED1ng nh\u01B0 Zoho, c\xE1c c\xF4ng c\u1EE5 Helpdesk v\xE0 Larksuite. Anh c\u0169ng t\u1EF1 h\u1ECDc c\xE1c ng\xF4n ng\u1EEF l\u1EADp tr\xECnh \u0111\u1EC3 hi\u1EC3u s\xE2u v\u1EC1 m\u1EB7t k\u1EF9 thu\u1EADt, t\u1ED1i \u01B0u h\xF3a t\xEDch h\u1EE3p h\u1EC7 th\u1ED1ng."
      },
      {
        number: 25,
        title: "25. Quan \u0111i\u1EC3m v\u1EC1 chuy\u1EC3n \u0111\u1ED5i s\u1ED1 trong CSKH",
        question: "Quan \u0111i\u1EC3m c\u1EE7a anh v\u1EC1 chuy\u1EC3n \u0111\u1ED5i s\u1ED1 trong CSKH?",
        answer: "Theo anh H\xF9ng Th\xE1i, chuy\u1EC3n \u0111\u1ED5i s\u1ED1 ph\u1EA3i b\xE1m s\xE1t tri\u1EBFt l\xFD: Hi\u1EC7u qu\u1EA3 \u2013 Nh\xE2n v\u0103n \u2013 B\u1EC1n v\u1EEFng. C\xF4ng ngh\u1EC7 gi\xFAp gi\u1EA3i ph\xF3ng con ng\u01B0\u1EDDi, kh\xF4ng ph\u1EA3i tri\u1EC7t ti\xEAu s\u1EF1 th\u1EA5u c\u1EA3m."
      },
      {
        number: 26,
        title: "26. M\u1EA3nh gh\xE9p c\xF4ng ngh\u1EC7 quan tr\u1ECDng nh\u1EA5t",
        question: 'V\u1EDBi m\u1ED9t h\u1EC7 th\u1ED1ng CSKH, "m\u1EA3nh gh\xE9p c\xF4ng ngh\u1EC7" quan tr\u1ECDng nh\u1EA5t l\xE0 g\xEC?',
        answer: "\u0110\xF3 ch\xEDnh l\xE0 H\u1EC7 th\u1ED1ng d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng t\u1EADp trung (Single Source of Truth), gi\xFAp gom to\xE0n b\u1ED9 h\xE0nh tr\xECnh kh\xE1ch h\xE0ng v\u1EC1 m\u1ED9t m\xE0n h\xECnh duy nh\u1EA5t."
      }
    ]
  },
  {
    id: "cat-6-culture-empathy",
    code: "6",
    title: "V\u0103n h\xF3a & Th\u1EA5u c\u1EA3m",
    description: "Ch\u1EC9 s\u1ED1 hi\u1EC7u su\u1EA5t, c\xE1 nh\xE2n h\xF3a, VoC v\xE0 gi\xE1 tr\u1ECB c\u1ED1t l\xF5i Th\u1EA5u c\u1EA3m",
    descriptionEn: "Performance metrics, personalization, VoC, and empathy culture",
    icon: "heart",
    color: "#6353B5",
    questions: [
      {
        number: 27,
        title: "27. \xC1p d\u1EE5ng c\xE1c ch\u1EC9 s\u1ED1 hi\u1EC7u su\u1EA5t",
        question: "Anh s\u1EED d\u1EE5ng c\xE1c ch\u1EC9 s\u1ED1 hi\u1EC7u su\u1EA5t n\xE0o?",
        answer: "Anh H\xF9ng Th\xE1i s\u1EED d\u1EE5ng b\u1ED9 c\xF4ng c\u1EE5 \u0111o l\u01B0\u1EDDng to\xE0n di\u1EC7n g\u1ED3m: FCR, NPS, CSAT, CES, SLA v\xE0 AHT."
      },
      {
        number: 28,
        title: "28. C\xE1 nh\xE2n h\xF3a d\u1ECBch v\u1EE5 khi m\u1EDF r\u1ED9ng quy m\xF4",
        question: "Khi m\u1EDF r\u1ED9ng quy m\xF4, l\xE0m sao \u0111\u1EC3 h\u1EC7 th\u1ED1ng v\u1EABn c\xE1 nh\xE2n h\xF3a?",
        answer: "Anh H\xF9ng Th\xE1i k\u1EBFt h\u1EE3p gi\u1EEFa T\u1EF1 \u0111\u1ED9ng h\xF3a (AI Chatbot) \u0111\u1EC3 x\u1EED l\xFD c\xE2u h\u1ECFi th\u01B0\u1EDDng g\u1EB7p v\xE0 D\u1EEF li\u1EC7u h\u1EC7 th\u1ED1ng \u0111\u1EC3 \u0111\u1ECBnh tuy\u1EBFn kh\xE1ch h\xE0ng VIP ho\u1EB7c khi\u1EBFu n\u1EA1i ph\u1EE9c t\u1EA1p t\u1EDBi chuy\xEAn vi\xEAn."
      },
      {
        number: 29,
        title: "29. \u1EE8ng d\u1EE5ng AI n\xE2ng cao tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng",
        question: "V\xED d\u1EE5 v\u1EC1 d\xF9ng d\u1EEF li\u1EC7u/AI \u0111\u1EC3 n\xE2ng tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng?",
        answer: "Anh H\xF9ng Th\xE1i t\u1EEBng tri\u1EC3n khai AI Text Analytics \u0111\u1EC3 qu\xE9t t\u1EEB kh\xF3a ti\xEAu c\u1EF1c/t\xEDch c\u1EF1c trong l\u1ECBch s\u1EED t\u01B0\u01A1ng t\xE1c, t\u1EEB \u0111\xF3 \u0111o l\u01B0\u1EDDng c\u1EA3m x\xFAc kh\xE1ch h\xE0ng m\u1ED9t c\xE1ch ch\u1EE7 \u0111\u1ED9ng."
      },
      {
        number: 30,
        title: "30. \u0110\u1ECBnh ngh\u0129a v\u1EC1 d\u1ECBch v\u1EE5 tuy\u1EC7t h\u1EA3o",
        question: "Th\u1EBF n\xE0o l\xE0 \u201Cd\u1ECBch v\u1EE5 tuy\u1EC7t h\u1EA3o\u201D?",
        answer: "V\u1EDBi anh H\xF9ng Th\xE1i, d\u1ECBch v\u1EE5 tuy\u1EC7t h\u1EA3o \u0111\u1EBFn t\u1EEB s\u1EF1 t\u1EADn t\xE2m \u0111\xFAng l\xFAc: c\xE1ch doanh nghi\u1EC7p gi\u1EA3i quy\u1EBFt v\u01B0\u1EE3t k\u1EF3 v\u1ECDng ngay khi kh\xE1ch h\xE0ng th\u1EA5t v\u1ECDng nh\u1EA5t."
      },
      {
        number: 31,
        title: "31. \u0110o l\u01B0\u1EDDng c\u1EA3m x\xFAc kh\xE1ch h\xE0ng ngo\xE0i con s\u1ED1 kh\u1EA3o s\xE1t",
        question: "L\xE0m sao \u0111\u1EC3 \u0111o l\u01B0\u1EDDng c\u1EA3m x\xFAc kh\xE1ch h\xE0ng ngo\xE0i nh\u1EEFng con s\u1ED1 kh\u1EA3o s\xE1t?",
        answer: "Anh ch\xFA tr\u1ECDng l\u1EAFng nghe v\xE0 ph\xE2n t\xEDch Ti\u1EBFng n\xF3i Kh\xE1ch h\xE0ng (VoC) th\xF4ng qua vi\u1EC7c k\u1EBFt h\u1EE3p c\xF4ng c\u1EE5 qu\xE9t t\u1EEB kh\xF3a c\u1EA3m x\xFAc v\xE0 theo d\xF5i t\u1EA7n su\u1EA5t quay l\u1EA1i t\u01B0\u01A1ng t\xE1c t\xEDch c\u1EF1c tr\xEAn c\u1ED9ng \u0111\u1ED3ng."
      },
      {
        number: 32,
        title: "32. Nu\xF4i d\u01B0\u1EE1ng t\u01B0 duy d\u1ECBch v\u1EE5",
        question: "Anh nu\xF4i d\u01B0\u1EE1ng \u201Ct\u01B0 duy d\u1ECBch v\u1EE5\u201D b\u1EB1ng c\xE1ch n\xE0o?",
        answer: "Anh \u0111\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 nguy\xEAn t\u1EAFc: L\u1EAFng nghe \u2013 Hi\u1EC3u s\xE2u \u2013 X\u1EED l\xFD tinh t\u1EBF, \u0111\u1ED3ng th\u1EDDi b\u1EA3n th\xE2n ng\u01B0\u1EDDi qu\u1EA3n l\xFD ph\u1EA3i lu\xF4n l\xE0m g\u01B0\u01A1ng."
      },
      {
        number: 33,
        title: "33. Gi\xE1 tr\u1ECB c\u1ED1t l\xF5i duy nh\u1EA5t",
        question: "Gi\xE1 tr\u1ECB c\u1ED1t l\xF5i duy nh\u1EA5t?",
        answer: 'Anh H\xF9ng Th\xE1i ki\xEAn \u0111\u1ECBnh ch\u1ECDn ch\u1EEF "Th\u1EA5u c\u1EA3m".'
      }
    ]
  },
  {
    id: "cat-7-organization-alignment",
    code: "7",
    title: "T\u1ED5 ch\u1EE9c & Ph\u1ED1i h\u1EE3p",
    description: "C\u01A1 c\u1EA5u 4 nh\xF3m, v\xF2ng l\u1EB7p ph\u1EA3n h\u1ED3i s\u1EA3n ph\u1EA9m v\xE0 b\xE1o c\xE1o C-Level",
    descriptionEn: "Department structure, Product feedback loops, and C-Level reporting",
    icon: "network",
    color: "#2563EB",
    questions: [
      {
        number: 34,
        title: "34. C\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c ph\xF2ng CSKH",
        question: "Anh t\u1ED5 ch\u1EE9c ph\xF2ng CSKH nh\u01B0 th\u1EBF n\xE0o?",
        answer: "Anh H\xF9ng Th\xE1i chia th\xE0nh 4 nh\xF3m li\xEAn k\u1EBFt: Ti\u1EBFp nh\u1EADn (Inbound), Ch\u1EE7 \u0111\u1ED9ng (Outbound), Nghi\u1EC7p v\u1EE5 chuy\xEAn s\xE2u v\xE0 \u0110\u1EA3m b\u1EA3o ch\u1EA5t l\u01B0\u1EE3ng (QA & Training)."
      },
      {
        number: 35,
        title: "35. Ph\u1ED1i h\u1EE3p v\u1EDBi ph\xF2ng Kinh doanh/S\u1EA3n ph\u1EA9m",
        question: "Ph\u1ED1i h\u1EE3p v\u1EDBi Kinh doanh/S\u1EA3n ph\u1EA9m ra sao?",
        answer: 'Anh thi\u1EBFt l\u1EADp "V\xF2ng l\u1EB7p ph\u1EA3n h\u1ED3i" \u0111\u1EC3 d\xF9ng d\u1EEF li\u1EC7u CSKH c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m v\xE0 \u0111i\u1EC1u ch\u1EC9nh k\u1ECBch b\u1EA3n truy\u1EC1n th\xF4ng ngay t\u1EEB \u0111\u1EA7u.'
      },
      {
        number: 36,
        title: "36. X\u1EED l\xFD m\xE2u thu\u1EABn li\xEAn ph\xF2ng ban",
        question: "X\u1EED l\xFD m\xE2u thu\u1EABn gi\u1EEFa CSKH v\xE0 c\xE1c ph\xF2ng ban kh\xE1c?",
        answer: "Anh H\xF9ng Th\xE1i d\xF9ng d\u1EEF li\u1EC7u ph\u1EA3n h\u1ED3i t\u1EEB kh\xE1ch h\xE0ng v\xE0 ch\u1EC9 s\u1ED1 SLA l\xE0m tr\u1ECDng t\xE0i kh\xE1ch quan \u0111\u1EC3 h\u01B0\u1EDBng c\xE1c b\xEAn t\u1EDBi m\u1EE5c ti\xEAu chung l\xE0 kh\xE1ch h\xE0ng."
      },
      {
        number: 37,
        title: "37. D\u1EF1 \xE1n li\xEAn ph\xF2ng ban ti\xEAu bi\u1EC3u",
        question: "Anh t\u1EEBng tham gia d\u1EF1 \xE1n li\xEAn ph\xF2ng ban n\xE0o?",
        answer: "Ti\xEAu bi\u1EC3u l\xE0 d\u1EF1 \xE1n c\xF9ng ph\xF2ng S\u1EA3n ph\u1EA9m v\xE0 Ph\xE1p l\xFD t\u1EA1i MoMo nh\u1EB1m \u0111\u1ECBnh h\xECnh khung quy tr\xECnh x\u1EED l\xFD c\xE1c s\u1EF1 c\u1ED1 c\xF4ng ngh\u1EC7 m\u1EDBi cho v\xED \u0111i\u1EC7n t\u1EED."
      },
      {
        number: 38,
        title: "38. C\u01A1 ch\u1EBF b\xE1o c\xE1o v\u1EDBi C-Level",
        question: "C\u01A1 ch\u1EBF b\xE1o c\xE1o \u2013 ph\u1ED1i h\u1EE3p hi\u1EC7u qu\u1EA3 v\u1EDBi l\xE3nh \u0111\u1EA1o c\u1EA5p cao?",
        answer: "Anh H\xF9ng Th\xE1i s\u1EED d\u1EE5ng h\u1EC7 th\u1ED1ng Realtime Dashboard \u0111\u1EC3 Ban gi\xE1m \u0111\u1ED1c n\u1EAFm b\u1EAFt t\xECnh h\xECnh tr\u1EF1c quan v\xE0 \u0111\u01B0a ra quy\u1EBFt \u0111\u1ECBnh k\u1ECBp th\u1EDDi."
      }
    ]
  },
  {
    id: "cat-8-leadership-differentiation",
    code: "8",
    title: "L\xE3nh \u0111\u1EA1o & T\u01B0 duy kh\xE1c bi\u1EC7t",
    description: "K\u1EBF ho\u1EA1ch 90 ng\xE0y, Value Center, d\u1EA5u \u1EA5n s\u1ED1 v\xE0 l\u1EDDi nh\u1EAFn th\u1EBF h\u1EC7 tr\u1EBB",
    descriptionEn: "90-day plan, Value Center mindset, digital impact, and mentorship",
    icon: "sparkles",
    color: "#A855F7",
    questions: [
      {
        number: 39,
        title: "39. K\u1EBF ho\u1EA1ch 90 ng\xE0y \u0111\u1EA7u nh\u1EADn nhi\u1EC7m v\u1EE5",
        question: "K\u1EBF ho\u1EA1ch 90 ng\xE0y \u0111\u1EA7u nh\u1EADn nhi\u1EC7m v\u1EE5?",
        answer: "Anh H\xF9ng Th\xE1i chia l\xE0m 3 giai \u0111o\u1EA1n: 30 ng\xE0y L\u1EAFng nghe & \u0110\xE1nh gi\xE1; 30 ng\xE0y Chu\u1EA9n h\xF3a & T\u1ED1i \u01B0u ng\u1EAFn h\u1EA1n; 30 ng\xE0y X\xE2y n\u1EC1n t\u1EA3ng d\xE0i h\u1EA1n & Automation."
      },
      {
        number: 40,
        title: "40. S\u1EF1 kh\xE1c bi\u1EC7t trong t\u01B0 duy d\u1ECBch v\u1EE5",
        question: "T\u01B0 duy d\u1ECBch v\u1EE5 c\u1EE7a anh c\xF3 g\xEC kh\xE1c bi\u1EC7t?",
        answer: 'Anh H\xF9ng Th\xE1i \u0111\u1ECBnh v\u1ECB CSKH l\xE0 "trung t\xE2m t\u1EA1o ra gi\xE1 tr\u1ECB", \u0111\u01B0a d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng ng\u01B0\u1EE3c v\xE0o \u0111\u1EC3 c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m v\xE0 t\u1ED1i \u01B0u doanh thu, thay v\xEC ch\u1EC9 qu\u1EA3n l\xFD vi m\xF4 \u0111\u1EC3 c\u1EAFt gi\u1EA3m chi ph\xED.'
      },
      {
        number: 41,
        title: "41. Vai tr\xF2 ng\u01B0\u1EDDi l\xE3nh \u0111\u1EA1o",
        question: "Vai tr\xF2 l\xE3nh \u0111\u1EA1o c\u1EE7a anh?",
        answer: "\u0110\xF3 l\xE0 s\u1EF1 k\u1EBFt h\u1EE3p gi\u1EEFa \u0110\u1ED3ng h\xE0nh v\xE0 d\u1EABn d\u1EAFt \u0111\u1EC3 m\u1ED7i nh\xE2n s\u1EF1 c\xF3 c\u01A1 h\u1ED9i ph\xE1t tri\u1EC3n t\u1ED1t h\u01A1n c\u1EA3."
      },
      {
        number: 42,
        title: "42. C\xE2n b\u1EB1ng gi\u1EEFa chi ti\u1EBFt v\xE0 chi\u1EBFn l\u01B0\u1EE3c",
        question: "S\u1EF1 c\xE2n b\u1EB1ng gi\u1EEFa chi ti\u1EBFt v\xE0 t\u1EA7m nh\xECn xa?",
        answer: "Anh H\xF9ng Th\xE1i nh\xECn b\u1EE9c tranh chi\u1EBFn l\u01B0\u1EE3c CX l\u1EDBn lao, \u0111\u1ED3ng th\u1EDDi c\u1EF1c k\u1EF3 t\u1EC9 m\u1EC9 trong chu\u1EA9n h\xF3a t\u1EEBng chi ti\u1EBFt quy tr\xECnh v\u1EADn h\xE0nh."
      },
      {
        number: 43,
        title: "43. D\u1EA5u \u1EA5n chuy\u1EC3n \u0111\u1ED5i s\u1ED1 n\u1ED5i b\u1EADt",
        question: "D\u1EA5u \u1EA5n chuy\u1EC3n \u0111\u1ED5i s\u1ED1 c\u1EE7a anh?",
        answer: 'H\u1EC7 th\u1ED1ng v\u1EADn h\xE0nh t\u1EF1 \u0111\u1ED9ng, th\xF4ng minh nh\u01B0ng mang \u0111\u1EADm t\xEDnh nh\xE2n v\u0103n; chuy\u1EC3n h\xF3a v\u0103n h\xF3a doanh nghi\u1EC7p t\u1EEB "ph\u1EE5c v\u1EE5 b\u1ECB \u0111\u1ED9ng" sang "ch\u1EE7 \u0111\u1ED9ng \u0111\u1ED3ng h\xE0nh".'
      },
      {
        number: 44,
        title: "44. Gi\u1EA3i quy\u1EBFt xung \u0111\u1ED9t quy tr\xECnh",
        question: "C\xE1ch anh x\u1EED l\xFD xung \u0111\u1ED9t trong quy tr\xECnh?",
        answer: "Anh H\xF9ng Th\xE1i lu\xF4n \u01B0u ti\xEAn ph\xE2n t\xEDch d\u1EEF li\u1EC7u, t\xECm ra \u0111i\u1EC3m ngh\u1EBDn v\xE0 th\u1ECFa thu\u1EADn d\u1EF1a tr\xEAn l\u1EE3i \xEDch kh\xE1ch h\xE0ng."
      },
      {
        number: 45,
        title: "45. \u0110\u1ECBnh ngh\u0129a s\u1EF1 th\xE0nh c\xF4ng c\u1EE7a nh\xE2n vi\xEAn CSKH",
        question: "Anh \u0111\u1ECBnh ngh\u0129a th\u1EBF n\xE0o v\u1EC1 s\u1EF1 th\xE0nh c\xF4ng c\u1EE7a m\u1ED9t nh\xE2n vi\xEAn CSKH?",
        answer: "\u0110\u1ED1i v\u1EDBi anh H\xF9ng Th\xE1i, \u0111\xF3 l\xE0 khi nh\xE2n vi\xEAn kh\xF4ng ch\u1EC9 x\u1EED l\xFD xong y\xEAu c\u1EA7u, m\xE0 c\xF2n hi\u1EC3u \u0111\u01B0\u1EE3c c\u1EA3m x\xFAc ph\xEDa sau v\xE0 t\u1EA1o ra k\u1EBFt n\u1ED1i b\u1EC1n v\u1EEFng v\u1EDBi kh\xE1ch h\xE0ng."
      },
      {
        number: 46,
        title: "46. T\u1EA7m quan tr\u1ECDng c\u1EE7a h\u1ECDc t\u1EADp li\xEAn t\u1EE5c",
        question: "Anh \u0111\xE1nh gi\xE1 t\u1EA7m quan tr\u1ECDng c\u1EE7a vi\u1EC7c h\u1ECDc t\u1EADp li\xEAn t\u1EE5c trong ngh\u1EC1 CSKH?",
        answer: "Anh H\xF9ng Th\xE1i cho r\u1EB1ng ng\xE0nh d\u1ECBch v\u1EE5 thay \u0111\u1ED5i t\u1EEBng ng\xE0y, n\xEAn t\u01B0 duy h\u1ECDc t\u1EADp li\xEAn t\u1EE5c (Lifelong learning) v\xE0 c\u1EADp nh\u1EADt c\xF4ng ngh\u1EC7 l\xE0 y\u1EBFu t\u1ED1 s\u1ED1ng c\xF2n c\u1EE7a ng\u01B0\u1EDDi l\xE3nh \u0111\u1EA1o."
      },
      {
        number: 47,
        title: "47. L\u1EDDi nh\u1EAFn nh\u1EE7 cho th\u1EBF h\u1EC7 tr\u1EBB",
        question: "L\u1EDDi nh\u1EAFn nh\u1EE7 c\u1EE7a anh t\u1EDBi c\xE1c b\u1EA1n tr\u1EBB \u0111ang b\u1EAFt \u0111\u1EA7u ngh\u1EC1 CSKH?",
        answer: 'Anh H\xF9ng Th\xE1i lu\xF4n nh\u1EAFn nh\u1EE7: H\xE3y xem m\u1ED7i khi\u1EBFu n\u1EA1i l\xE0 m\u1ED9t b\xE0i h\u1ECDc, v\xE0 s\u1EF1 th\u1EA5u c\u1EA3m ch\xEDnh l\xE0 "v\u0169 kh\xED" m\u1EA1nh nh\u1EA5t \u0111\u1EC3 b\u1EA1n th\u0103ng ti\u1EBFn trong b\u1EA5t k\u1EF3 l\u0129nh v\u1EF1c n\xE0o.'
      }
    ]
  }
];
var TRINHAN_SAMPLE_QUESTION_CATEGORIES = RAW_CATEGORIES.map((cat) => {
  const items = cat.questions.map((q) => ({
    id: q.number,
    number: q.number,
    categoryId: cat.id,
    title: q.title,
    question: q.question,
    answer: q.answer,
    sourceStatus: "verified"
  }));
  return {
    id: cat.id,
    code: cat.code,
    title: cat.title,
    labelWithNumber: `${cat.code}. ${cat.title}`,
    description: cat.description,
    descriptionEn: cat.descriptionEn,
    icon: cat.icon,
    color: cat.color,
    items,
    questions: items
  };
});
var ALL_SAMPLE_QUESTIONS = TRINHAN_SAMPLE_QUESTION_CATEGORIES.flatMap((c) => c.items);

// src/data/projectSpecs/strategyAndSopSpecs.ts
var STRATEGY_AND_SOP_SPECS = {
  p1_2: {
    subtitleEn: "Departmental Goal Alignment & KPI/OKR Governance System",
    tagline: "M\u1EE5c ti\xEAu \u0111\u1ED3ng b\u1ED9 \u2013 Ch\u1EC9 s\u1ED1 minh b\u1EA1ch \u2013 \u0110o l\u01B0\u1EDDng th\u1EDDi gian th\u1EF1c \u2013 Th\xFAc \u0111\u1EA9y hi\u1EC7u su\u1EA5t b\u1EC1n v\u1EEFng.",
    overview: [
      "Thi\u1EBFt l\u1EADp m\u1EE5c ti\xEAu v\xE0 h\u1EC7 th\u1ED1ng KPI/OKR ph\xF2ng ban l\xE0 d\u1EF1 \xE1n qu\u1EA3n tr\u1ECB tr\u1ECDng t\xE2m nh\u1EB1m chuy\u1EC3n \u0111\u1ED5i ph\u01B0\u01A1ng th\u1EE9c \u0111i\u1EC1u h\xE0nh CSKH t\u1EEB \u0111\xE1nh gi\xE1 c\u1EA3m t\xEDnh sang qu\u1EA3n tr\u1ECB d\u1EF1a tr\xEAn d\u1EEF li\u1EC7u, k\u1EBFt n\u1ED1i ch\u1EB7t ch\u1EBD n\u1ED7 l\u1EF1c v\u1EADn h\xE0nh h\u1EB1ng ng\xE0y c\u1EE7a \u0111\u1ED9i ng\u0169 >100 nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 v\xE0 \u0111\u1ED1i t\xE1c BPO v\u1EDBi c\xE1c \u01B0u ti\xEAn chi\u1EBFn l\u01B0\u1EE3c c\u1EE7a Ban l\xE3nh \u0111\u1EA1o.",
      "D\u1EF1 \xE1n kh\xF4ng d\u1EEBng \u1EDF vi\u1EC7c ban h\xE0nh b\u1EA3ng ch\u1EC9 ti\xEAu cu\u1ED1i th\xE1ng, m\xE0 ki\u1EBFn t\u1EA1o m\u1ED9t h\u1EC7 sinh th\xE1i m\u1EE5c ti\xEAu hai t\u1EA7ng: OKR t\u1EA1o \u0111\u1ED9ng l\u1EF1c b\u1EE9t ph\xE1 v\xE0 c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng ban, k\u1EBFt h\u1EE3p c\xF9ng b\u1ED9 KPI v\u1EADn h\xE0nh c\xE2n b\u1EB1ng gi\u1EEFa t\u1ED1c \u0111\u1ED9 ph\u1EA3n h\u1ED3i (SLA/AHT), ch\u1EA5t l\u01B0\u1EE3ng gi\u1EA3i quy\u1EBFt (FCR/QA) v\xE0 c\u1EA3m x\xFAc kh\xE1ch h\xE0ng (CSAT/NPS).",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng b\u1ED9 ph\u1EADn CX / \u0110i\u1EC1u h\xE0nh CSKH, tr\u1ECDng t\xE2m \u0111i\u1EC1u h\xE0nh l\xE0 chu\u1EA9n h\xF3a \u0111\u1ECBnh ngh\u0129a c\xF4ng th\u1EE9c, \u0111\u1ED3ng b\u1ED9 ngu\u1ED3n d\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng l\xEAn Dashboard th\u1EDDi gian th\u1EF1c v\xE0 thi\u1EBFt l\u1EADp chu k\u1EF3 \u0111\xE1nh gi\xE1 \u2013 hu\u1EA5n luy\u1EC7n minh b\u1EA1ch, gi\xFAp m\u1ED7i chuy\xEAn vi\xEAn t\u1EF1 ch\u1EE7 theo d\xF5i hi\u1EC7u su\u1EA5t c\xE1 nh\xE2n m\u1ED7i ng\xE0y."
    ],
    context: {
      intro: "Khi quy m\xF4 nh\xE2n s\u1EF1 CSKH m\u1EDF r\u1ED9ng nhanh c\u1EA3 \u0111\u1ED9i ng\u0169 tr\u1EF1c ti\u1EBFp l\u1EABn thu\xEA ngo\xE0i, c\xF4ng t\xE1c ho\u1EA1ch \u0111\u1ECBnh m\u1EE5c ti\xEAu v\xE0 \u0111o l\u01B0\u1EDDng hi\u1EC7u su\u1EA5t th\u01B0\u1EDDng \u0111\u1ED1i m\u1EB7t v\u1EDBi 7 \u0111i\u1EC3m ngh\u1EBDn \u0111i\u1EC3n h\xECnh:",
      challenges: [
        "M\u1EE5c ti\xEAu ph\xF2ng CSKH t\xE1ch r\u1EDDi v\u1EDBi \u0111\u1ECBnh h\u01B0\u1EDBng t\u0103ng tr\u01B0\u1EDFng doanh thu, gi\u1EEF ch\xE2n ng\u01B0\u1EDDi d\xF9ng v\xE0 t\u1ED1i \u01B0u chi ph\xED c\u1EE7a Ban Gi\xE1m \u0111\u1ED1c.",
        "\u0110\u1ECBnh ngh\u0129a v\xE0 c\xF4ng th\u1EE9c t\xEDnh c\xE1c ch\u1EC9 s\u1ED1 nh\u01B0 AHT, FCR, SLA ch\u01B0a th\u1ED1ng nh\u1EA5t gi\u1EEFa n\u1ED9i b\u1ED9, BPO v\xE0 kh\u1ED1i c\xF4ng ngh\u1EC7.",
        "D\u1EEF li\u1EC7u b\xE1o c\xE1o ph\xE2n t\xE1n tr\xEAn nhi\u1EC1u file Excel th\u1EE7 c\xF4ng, c\xF3 \u0111\u1ED9 tr\u1EC5 3\u20137 ng\xE0y khi\u1EBFn qu\u1EA3n l\xFD ca kh\xF4ng th\u1EC3 can thi\u1EC7p k\u1ECBp th\u1EDDi.",
        "Ch\u1EC9 ti\xEAu KPI thi\xEAn v\u1EC1 s\u1ED1 l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi/ticket (Efficiency) l\xE0m nh\xE2n vi\xEAn c\xF3 xu h\u01B0\u1EDBng v\u1ED9i v\xE0ng, b\u1ECF s\xF3t ch\u1EA5t l\u01B0\u1EE3ng tr\u1EA3i nghi\u1EC7m.",
        "Thi\u1EBFu minh b\u1EA1ch trong c\xE1ch ghi nh\u1EADn n\u0103ng su\u1EA5t t\u1EEBng ca tr\u1EF1c v\xE0 gi\u1EEFa c\xE1c nh\xF3m nghi\u1EC7p v\u1EE5 c\xF3 \u0111\u1ED9 kh\xF3 kh\xE1c nhau.",
        "Nh\xE2n vi\xEAn kh\xF4ng nh\xECn th\u1EA5y ti\u1EBFn \u0111\u1ED9 ch\u1EC9 s\u1ED1 c\u1EE7a b\u1EA3n th\xE2n trong ng\xE0y n\xEAn thi\u1EBFu \u0111\u1ED9ng l\u1EF1c t\u1EF1 \u0111i\u1EC1u ch\u1EC9nh h\xE0nh vi ph\u1EE5c v\u1EE5.",
        "\u0110\xE1nh gi\xE1 hi\u1EC7u su\u1EA5t cu\u1ED1i k\u1EF3 ch\u01B0a g\u1EAFn k\u1EBFt v\u1EDBi k\u1EBF ho\u1EA1ch hu\u1EA5n luy\u1EC7n (Coaching) v\xE0 l\u1ED9 tr\xECnh khen th\u01B0\u1EDFng \u2013 th\u0103ng ti\u1EBFn."
      ],
      challengeTitles: [
        "M\u1EE5c ti\xEAu ph\xE2n t\xE1n",
        "C\xF4ng th\u1EE9c thi\u1EBFu chu\u1EA9n",
        "B\xE1o c\xE1o tr\u1EC5 nh\u1ECBp",
        "L\u1EC7ch c\xE1n c\xE2n KPI",
        "Ch\u01B0a c\xF4ng b\u1EB1ng ca k\xEDp",
        "Thi\u1EBFu ph\u1EA3n h\u1ED3i ng\xE0y",
        "T\xE1ch r\u1EDDi \u0111\xE3i ng\u1ED9"
      ],
      conclusion: "D\u1EF1 \xE1n \u0111\u01B0\u1EE3c tri\u1EC3n khai nh\u1EB1m gi\u1EA3i quy\u1EBFt ba b\xE0i to\xE1n c\u1ED1t l\xF5i: \u0111\u1ED3ng b\u1ED9 chi\u1EBFn l\u01B0\u1EE3c t\u1EEB tr\xEAn xu\u1ED1ng, chu\u1EA9n h\xF3a d\u1EEF li\u1EC7u \u0111o l\u01B0\u1EDDng th\u1EDDi gian th\u1EF1c v\xE0 c\xE2n b\u1EB1ng h\xE0i h\xF2a gi\u1EEFa hi\u1EC7u su\u1EA5t v\u1EDBi tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu li\xEAn k\u1EBFt chi\u1EBFn l\u01B0\u1EE3c",
        items: [
          "Chuy\u1EC3n h\xF3a 100% m\u1EE5c ti\xEAu c\u1EA5p c\xF4ng ty th\xE0nh b\u1EA3n \u0111\u1ED3 OKR r\xF5 r\xE0ng cho kh\u1ED1i CSKH theo t\u1EEBng qu\xFD.",
          "G\u1EAFn tr\xE1ch nhi\u1EC7m ch\u1EC9 s\u1ED1 gi\u1EEFa CSKH v\u1EDBi Product, V\u1EADn h\xE0nh v\xE0 Kinh doanh th\xF4ng qua cam k\u1EBFt OLA minh b\u1EA1ch.",
          "Thi\u1EBFt l\u1EADp nh\u1ECBp \u0111i\u1EC7u r\xE0 so\xE1t OKR \u0111\u1ECBnh k\u1EF3 tu\u1EA7n/th\xE1ng \u0111\u1EC3 k\u1ECBp th\u1EDDi xoay tr\u1EE5c khi th\u1ECB tr\u01B0\u1EDDng bi\u1EBFn \u0111\u1ED9ng."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu chu\u1EA9n h\xF3a & minh b\u1EA1ch",
        items: [
          "Ban h\xE0nh T\u1EEB \u0111i\u1EC3n KPI th\u1ED1ng nh\u1EA5t \u0111\u1ECBnh ngh\u0129a, c\xF4ng th\u1EE9c, ngu\u1ED3n d\u1EEF li\u1EC7u v\xE0 tr\u1ECDng s\u1ED1 cho 100% v\u1ECB tr\xED.",
          "X\xE2y d\u1EF1ng b\u1EA3ng ch\u1EC9 ti\xEAu c\xE2n b\u1EB1ng 4 nh\xF3m: T\u1ED1c \u0111\u1ED9 \u0111\xE1p \u1EE9ng, Ch\u1EA5t l\u01B0\u1EE3ng x\u1EED l\xFD, H\xE0i l\xF2ng kh\xE1ch h\xE0ng v\xE0 K\u1EF7 lu\u1EADt tu\xE2n th\u1EE7.",
          "\u0110\u01B0a to\xE0n b\u1ED9 ch\u1EC9 s\u1ED1 c\xE1 nh\xE2n, nh\xF3m v\xE0 \u0111\u1ED1i t\xE1c BPO l\xEAn Dashboard th\u1EDDi gian th\u1EF1c thay cho t\u1ED5ng h\u1EE3p th\u1EE7 c\xF4ng."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu b\u1EE9t ph\xE1 hi\u1EC7u su\u1EA5t",
        items: [
          "N\xE2ng 25% n\u0103ng su\u1EA5t gi\u1EA3i quy\u1EBFt y\xEAu c\u1EA7u/ng\xE0y m\xE0 v\u1EABn gi\u1EEF CSAT v\xE0 QA Score \u1EDF ng\u01B0\u1EE1ng xu\u1EA5t s\u1EAFc.",
          "Gi\u1EA3m 35% th\u1EDDi gian ph\xE1t hi\u1EC7n v\xE0 x\u1EED l\xFD c\xE1c \u0111i\u1EC3m ngh\u1EBDn v\u1EADn h\xE0nh nh\u1EDD h\u1EC7 th\u1ED1ng c\u1EA3nh b\xE1o s\u1EDBm.",
          "T\u1EA1o n\u1EC1n t\u1EA3ng \u0111\xE1nh gi\xE1 c\xF4ng b\u1EB1ng ph\u1EE5c v\u1EE5 x\xE9t th\u01B0\u1EDFng, t\u0103ng l\u01B0\u01A1ng v\xE0 quy ho\u1EA1ch nh\xE2n s\u1EF1 k\u1EBF th\u1EEBa."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "R\xE0 so\xE1t chi\u1EBFn l\u01B0\u1EE3c & ch\u1EA9n \u0111o\xE1n h\u1EC7 th\u1ED1ng ch\u1EC9 s\u1ED1",
        intro: "\u0110\xE1nh gi\xE1 to\xE0n di\u1EC7n b\u1ED9 ch\u1EC9 ti\xEAu hi\u1EC7n h\xE0nh v\xE0 nhu c\u1EA7u \u0111i\u1EC1u h\xE0nh t\u1EEB Ban Gi\xE1m \u0111\u1ED1c \u0111\u1EBFn c\u1EA5p tr\u01B0\u1EDFng nh\xF3m.",
        tasks: [
          "Ph\u1ECFng v\u1EA5n C-Level v\xE0 tr\u01B0\u1EDFng b\u1ED9 ph\u1EADn li\xEAn quan \u0111\u1EC3 l\xE0m r\xF5 \u01B0u ti\xEAn t\u0103ng tr\u01B0\u1EDFng, chi ph\xED v\xE0 tr\u1EA3i nghi\u1EC7m t\u1EEBng giai \u0111o\u1EA1n.",
          "Ki\u1EC3m to\xE1n to\xE0n b\u1ED9 ch\u1EC9 s\u1ED1 CSKH \u0111ang \xE1p d\u1EE5ng, ph\xE1t hi\u1EC7n c\xE1c KPI xung \u0111\u1ED9t ho\u1EB7c g\xE2y h\xE0nh vi \u0111\u1ED1i ph\xF3.",
          "\u0110o l\u01B0\u1EDDng \u0111\u1ED9 tin c\u1EADy c\u1EE7a d\u1EEF li\u1EC7u g\u1ED1c t\u1EEB t\u1ED5ng \u0111\xE0i, CRM, Livechat v\xE0 h\u1EC7 th\u1ED1ng kh\u1EA3o s\xE1t.",
          "Ph\xE2n t\xEDch t\u01B0\u01A1ng quan gi\u1EEFa c\xE1c ch\u1EC9 s\u1ED1 v\u1EADn h\xE0nh n\u1ED9i b\u1ED9 v\u1EDBi m\u1EE9c \u0111\u1ED9 h\xE0i l\xF2ng th\u1EF1c t\u1EBF c\u1EE7a kh\xE1ch h\xE0ng.",
          "X\xE1c \u0111\u1ECBnh b\u1ED9 ch\u1EC9 s\u1ED1 c\u1ED1t l\xF5i (North Star Metrics) v\xE0 ng\u01B0\u1EE1ng chu\u1EA9n m\u1EE5c ti\xEAu theo t\u1EEBng nh\xF3m nghi\u1EC7p v\u1EE5."
        ],
        deliverable: "B\xE1o c\xE1o ki\u1EC3m to\xE1n KPI hi\u1EC7n tr\u1EA1ng v\xE0 B\u1EA3n \u0111\u1ED3 li\xEAn k\u1EBFt m\u1EE5c ti\xEAu chi\u1EBFn l\u01B0\u1EE3c CSKH."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Thi\u1EBFt k\u1EBF khung OKR & ma tr\u1EADn KPI \u0111a t\u1EA7ng",
        intro: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng m\u1EE5c ti\xEAu ph\xE2n t\u1EA7ng t\u1EEB c\u1EA5p Ph\xF2ng, c\u1EA5p Nh\xF3m/\u0110\u1ED1i t\xE1c BPO \u0111\u1EBFn t\u1EEBng Chuy\xEAn vi\xEAn tuy\u1EBFn \u0111\u1EA7u.",
        tasks: [
          "Thi\u1EBFt k\u1EBF OKR c\u1EA5p ph\xF2ng h\xE0ng qu\xFD t\u1EADp trung v\xE0o c\xE1c d\u1EF1 \xE1n chuy\u1EC3n \u0111\u1ED5i, gi\u1EA3m t\u1EF7 l\u1EC7 li\xEAn h\u1EC7 l\u1EB7p l\u1EA1i v\xE0 n\xE2ng NPS.",
          "X\xE2y d\u1EF1ng ma tr\u1EADn KPI v\u1EADn h\xE0nh ri\xEAng bi\u1EC7t cho t\u1EEBng lu\u1ED3ng: Hotline, Livechat, Email/Ticket, Back-office v\xE0 VIP Care.",
          "Ph\xE2n b\u1ED5 tr\u1ECDng s\u1ED1 khoa h\u1ECDc gi\u1EEFa Nh\xF3m Hi\u1EC7u su\u1EA5t (SLA, AHT, N\u0103ng su\u1EA5t), Nh\xF3m Ch\u1EA5t l\u01B0\u1EE3ng (FCR, QA) v\xE0 Nh\xF3m C\u1EA3m x\xFAc (CSAT).",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF h\u1EC7 s\u1ED1 \u0111\u1ED9 kh\xF3 theo ph\xE2n lo\u1EA1i nghi\u1EC7p v\u1EE5 \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o c\xF4ng b\u1EB1ng tuy\u1EC7t \u0111\u1ED1i khi \u0111\xE1nh gi\xE1.",
          "Chu\u1EA9n h\xF3a b\u1ED9 ch\u1EC9 s\u1ED1 OLA ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban cho c\xE1c ca x\u1EED l\xFD chuy\u1EC3n c\u1EA5p k\u1EF9 thu\u1EADt v\xE0 t\xE0i ch\xEDnh."
        ],
        note: "M\u1ED7i v\u1ECB tr\xED ch\u1EC9 duy tr\xEC 4\u20136 ch\u1EC9 s\u1ED1 tr\u1ECDng t\xE2m c\xF3 kh\u1EA3 n\u0103ng ki\u1EC3m so\xE1t tr\u1EF1c ti\u1EBFp \u0111\u1EC3 tr\xE1nh d\xE0n tr\u1EA3i s\u1EF1 t\u1EADp trung.",
        deliverable: "Khung OKR Ph\xF2ng CSKH v\xE0 Ma tr\u1EADn KPI chi ti\u1EBFt cho 100% ch\u1EE9c danh."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Ban h\xE0nh T\u1EEB \u0111i\u1EC3n KPI & Quy ch\u1EBF \u0111\xE1nh gi\xE1",
        intro: "V\u0103n b\u1EA3n h\xF3a m\u1ECDi quy t\u1EAFc \u0111o l\u01B0\u1EDDng nh\u1EB1m lo\u1EA1i b\u1ECF tranh c\xE3i v\xE0 t\u1EA1o s\u1EF1 \u0111\u1ED3ng thu\u1EADn cao trong to\xE0n \u0111\u1ED9i ng\u0169.",
        tasks: [
          "So\u1EA1n th\u1EA3o T\u1EEB \u0111i\u1EC3n KPI \u0111\u1ECBnh ngh\u0129a r\xF5 c\xF4ng th\u1EE9c to\xE1n h\u1ECDc, \u0111i\u1EC1u ki\u1EC7n lo\u1EA1i tr\u1EEB h\u1EE3p l\u1EC7 v\xE0 ngu\u1ED3n d\u1EEF li\u1EC7u tr\xEDch xu\u1EA5t.",
          "X\xE2y d\u1EF1ng thang \u0111i\u1EC3m x\u1EBFp h\u1EA1ng hi\u1EC7u su\u1EA5t (S, A, B, C, D) g\u1EAFn li\u1EC1n v\u1EDBi quy ch\u1EBF th\u01B0\u1EDFng n\u0103ng su\u1EA5t v\xE0 \u0111\xE0o t\u1EA1o l\u1EA1i.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh khi\u1EBFu n\u1EA1i \u2013 \u0111\u1ED1i so\xE1t s\u1ED1 li\u1EC7u KPI minh b\u1EA1ch v\xE0o \u0111\u1EA7u m\u1ED7i chu k\u1EF3 ch\u1ED1t c\xF4ng.",
          "Chu\u1EA9n h\xF3a \u0111i\u1EC1u kho\u1EA3n KPI & c\u01A1 ch\u1EBF th\u01B0\u1EDFng ph\u1EA1t SLA trong h\u1EE3p \u0111\u1ED3ng \u0111i\u1EC1u h\xE0nh v\u1EDBi \u0111\u1ED1i t\xE1c BPO.",
          "T\u1ED5 ch\u1EE9c truy\u1EC1n th\xF4ng n\u1ED9i b\u1ED9 v\xE0 gi\u1EA3i \u0111\xE1p tr\u1EF1c ti\u1EBFp \u0111\u1EC3 to\xE0n b\u1ED9 nh\xE2n s\u1EF1 hi\u1EC3u r\xF5 c\xE1ch t\xEDnh \u0111i\u1EC3m."
        ],
        deliverable: "B\u1ED9 T\u1EEB \u0111i\u1EC3n KPI chu\u1EA9n h\xF3a v\xE0 Quy ch\u1EBF \u0110\xE1nh gi\xE1 Hi\u1EC7u su\u1EA5t Ph\xF2ng CSKH."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "T\xEDch h\u1EE3p d\u1EEF li\u1EC7u & Dashboard th\u1EDDi gian th\u1EF1c",
        intro: "T\u1EF1 \u0111\u1ED9ng h\xF3a \u0111\u01B0\u1EDDng \u1ED1ng thu th\u1EADp s\u1ED1 li\u1EC7u \u0111\u1EC3 lo\u1EA1i b\u1ECF ho\xE0n to\xE0n b\xE1o c\xE1o Excel th\u1EE7 c\xF4ng ch\u1EADm tr\u1EC5.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p IT/Data k\u1EBFt n\u1ED1i API t\u1EEB t\u1ED5ng \u0111\xE0i, CRM, c\xF4ng c\u1EE5 QA v\xE0 h\u1EC7 th\u1ED1ng kh\u1EA3o s\xE1t CSAT v\u1EC1 kho d\u1EEF li\u1EC7u t\u1EADp trung.",
          "Thi\u1EBFt k\u1EBF Dashboard Power BI hi\u1EC3n th\u1ECB ti\u1EBFn \u0111\u1ED9 m\u1EE5c ti\xEAu theo ng\xE0y, tu\u1EA7n, th\xE1ng \u1EDF 3 g\xF3c nh\xECn: L\xE3nh \u0111\u1EA1o, Team Lead v\xE0 Agent.",
          "X\xE2y d\u1EF1ng b\u1EA3ng x\u1EBFp h\u1EA1ng thi \u0111ua theo ca tr\u1EF1c v\xE0 c\u01A1 ch\u1EBF c\u1EA3nh b\xE1o \u0111\u1ECF khi ch\u1EC9 s\u1ED1 c\xF3 xu h\u01B0\u1EDBng tr\u01B0\u1EE3t ng\u01B0\u1EE1ng.",
          "Ki\u1EC3m th\u1EED \u0111\u1ED1i chi\u1EBFu ch\xE9o s\u1ED1 li\u1EC7u t\u1EF1 \u0111\u1ED9ng v\u1EDBi b\xE1o c\xE1o g\u1ED1c \u0111\u1EA3m b\u1EA3o \u0111\u1ED9 ch\xEDnh x\xE1c \u0111\u1EA1t 99.9%.",
          "C\u1EA5p quy\u1EC1n truy c\u1EADp Dashboard tr\u1EF1c ti\u1EBFp cho t\u1EEBng nh\xE2n vi\xEAn v\xE0 \u0111\u1EA7u m\u1ED1i qu\u1EA3n l\xFD \u0111\u1ED1i t\xE1c BPO."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng Dashboard KPI/OKR th\u1EDDi gian th\u1EF1c v\u1EADn h\xE0nh t\u1EF1 \u0111\u1ED9ng 24/7."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Thi\u1EBFt l\u1EADp nh\u1ECBp \u0111i\u1EC1u h\xE0nh & giao ban hi\u1EC7u su\u1EA5t",
        intro: "\u0110\u01B0a d\u1EEF li\u1EC7u ch\u1EC9 s\u1ED1 v\xE0o th\xF3i quen ra quy\u1EBFt \u0111\u1ECBnh h\u1EB1ng ng\xE0y c\u1EE7a c\xE1c c\u1EA5p qu\u1EA3n l\xFD.",
        tasks: [
          "Chu\u1EA9n h\xF3a k\u1ECBch b\u1EA3n h\u1ECDp \u0111\u1EA7u ca 10 ph\xFAt (Daily Huddle) r\xE0 so\xE1t SLA h\xF4m tr\u01B0\u1EDBc v\xE0 m\u1EE5c ti\xEAu tr\u1ECDng t\xE2m trong ng\xE0y.",
          "Thi\u1EBFt l\u1EADp bu\u1ED5i Weekly Business Review (WBR) ph\xE2n t\xEDch xu h\u01B0\u1EDBng s\u1EE5t gi\u1EA3m ch\u1EC9 s\u1ED1 v\xE0 nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5.",
          "X\xE2y d\u1EF1ng m\u1EABu b\xE1o c\xE1o OKR Check-in h\xE0ng tu\u1EA7n \u0111\xE1nh d\u1EA5u tr\u1EA1ng th\xE1i Xanh/V\xE0ng/\u0110\u1ECF c\u1EE7a t\u1EEBng k\u1EBFt qu\u1EA3 then ch\u1ED1t.",
          "H\u01B0\u1EDBng d\u1EABn Team Leader k\u1EF9 n\u0103ng \u0111\u1ECDc d\u1EEF li\u1EC7u theo t\u1EEBng c\xE1 nh\xE2n thay v\xEC ch\u1EC9 nh\xECn s\u1ED1 trung b\xECnh c\u1EE7a c\u1EA3 nh\xF3m.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF k\xEDch ho\u1EA1t h\xE0nh \u0111\u1ED9ng kh\u1EAFc ph\u1EE5c t\u1EE9c th\xEC khi Backlog ho\u1EB7c t\u1EF7 l\u1EC7 cu\u1ED9c g\u1ECDi nh\u1EE1 v\u01B0\u1EE3t ng\u01B0\u1EE1ng."
        ],
        deliverable: "B\u1ED9 quy tr\xECnh Nh\u1ECBp \u0111i\u1EC1u h\xE0nh Hi\u1EC7u su\u1EA5t (Daily/Weekly/Monthly Governance)."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "G\u1EAFn k\u1EBFt KPI v\u1EDBi Coaching & ph\xE1t tri\u1EC3n n\u0103ng l\u1EF1c",
        intro: "Bi\u1EBFn s\u1ED1 li\u1EC7u \u0111o l\u01B0\u1EDDng th\xE0nh c\xF4ng c\u1EE5 \u0111\u1ED3ng h\xE0nh gi\xFAp nh\xE2n vi\xEAn ti\u1EBFn b\u1ED9 th\u1EF1c ch\u1EA5t.",
        tasks: [
          "Ph\xE2n nh\xF3m nh\xE2n s\u1EF1 theo ma tr\u1EADn K\u1EF9 n\u0103ng \u2013 Hi\u1EC7u su\u1EA5t \u0111\u1EC3 thi\u1EBFt k\u1EBF l\u1ED9 tr\xECnh k\xE8m c\u1EB7p ph\xF9 h\u1EE3p.",
          "Thi\u1EBFt l\u1EADp bi\u1EC3u m\u1EABu Coaching 1-1 d\u1EF1a tr\xEAn d\u1EEF li\u1EC7u th\u1EF1c t\u1EBF: ch\u1ECDn \u0111\xFAng 1\u20132 ch\u1EC9 s\u1ED1 c\u1EA7n c\u1EA3i thi\u1EC7n m\u1ED7i tu\u1EA7n.",
          "Ph\xE1t \u0111\u1ED9ng c\xE1c chi\u1EBFn d\u1ECBch thi \u0111ua theo tu\u1EA7n/th\xE1ng g\u1EAFn v\u1EDBi gi\xE1 tr\u1ECB ph\u1EE5c v\u1EE5 kh\xE1ch h\xE0ng thay v\xEC ch\u1EC9 ch\u1EA1y theo s\u1EA3n l\u01B0\u1EE3ng.",
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF ghi nh\u1EADn k\u1ECBp th\u1EDDi c\xE1c c\xE1 nh\xE2n \u0111\u1EA1t chu\u1ED7i ng\xE0y gi\u1EEF v\u1EEFng CSAT tuy\u1EC7t \u0111\u1ED1i v\xE0 FCR cao.",
          "Li\xEAn k\u1EBFt k\u1EBFt qu\u1EA3 KPI t\xEDch l\u0169y 6\u201312 th\xE1ng v\u1EDBi ti\xEAu chu\u1EA9n x\xE9t n\xE2ng b\u1EADc v\xE0 tuy\u1EC3n ch\u1ECDn Team Leader ngu\u1ED3n."
        ],
        deliverable: "Quy tr\xECnh Performance Coaching 1-1 v\xE0 Khung ch\xEDnh s\xE1ch Khen th\u01B0\u1EDFng \u2013 Th\u0103ng ti\u1EBFn g\u1EAFn KPI."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ki\u1EC3m th\u1EED hi\u1EC7u chu\u1EA9n & t\u1ED1i \u01B0u li\xEAn t\u1EE5c",
        intro: "Theo d\xF5i t\xE1c \u0111\u1ED9ng th\u1EF1c t\u1EBF c\u1EE7a b\u1ED9 ch\u1EC9 ti\xEAu m\u1EDBi l\xEAn h\xE0nh vi nh\xE2n s\u1EF1 v\xE0 tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng \u0111\u1EC3 tinh ch\u1EC9nh k\u1ECBp th\u1EDDi.",
        tasks: [
          "Tri\u1EC3n khai ch\u1EA1y song song (Shadow Run) 30 ng\xE0y \u0111\u1EC3 ki\u1EC3m tra \u0111\u1ED9 \u1ED5n \u0111\u1ECBnh c\u1EE7a ng\u01B0\u1EE1ng m\u1EE5c ti\xEAu v\xE0 tr\u1ECDng s\u1ED1.",
          "Thu th\u1EADp ph\u1EA3n h\u1ED3i 2 chi\u1EC1u t\u1EEB nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u, QA v\xE0 Team Lead v\u1EC1 t\xEDnh kh\u1EA3 thi c\u1EE7a b\u1ED9 KPI.",
          "Ph\xE1t hi\u1EC7n v\xE0 b\u1ECBt c\xE1c k\u1EBD h\u1EDF h\xE0nh vi (nh\u01B0 c\u1ED1 t\xECnh ng\u1EAFt m\xE1y s\u1EDBm \u0111\u1EC3 gi\u1EA3m AHT ho\u1EB7c \u0111\xF9n \u0111\u1EA9y ticket kh\xF3).",
          "Hi\u1EC7u chu\u1EA9n l\u1EA1i c\xE1c ch\u1EC9 ti\xEAu theo m\xF9a v\u1EE5 cao \u0111i\u1EC3m (Mega Sale, L\u1EC5 T\u1EBFt) \u0111\u1EC3 b\u1EA3o to\xE0n \u0111\u1ED9ng l\u1EF1c \u0111\u1ED9i ng\u0169.",
          "\u0110\u1ECBnh k\u1EF3 cu\u1ED1i qu\xFD \u0111\xE1nh gi\xE1 l\u1EA1i to\xE0n b\u1ED9 b\u1ED9 OKR/KPI tr\u01B0\u1EDBc khi b\u01B0\u1EDBc v\xE0o chu k\u1EF3 ho\u1EA1ch \u0111\u1ECBnh k\u1EBF ti\u1EBFp."
        ],
        deliverable: "Bi\xEAn b\u1EA3n hi\u1EC7u chu\u1EA9n b\u1ED9 ch\u1EC9 s\u1ED1 sau Pilot v\xE0 Quy tr\xECnh r\xE0 so\xE1t KPI/OKR \u0111\u1ECBnh k\u1EF3 qu\xFD."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n k\u1EBFt h\u1EE3p ph\u01B0\u01A1ng ph\xE1p Balanced Scorecard (Th\u1EBB \u0111i\u1EC3m c\xE2n b\u1EB1ng) v\xE0 chu tr\xECnh OKR linh ho\u1EA1t \u0111\u1EC3 v\u1EEBa gi\u1EEF v\u1EEFng k\u1EF7 lu\u1EADt v\u1EADn h\xE0nh v\u1EEBa th\xFAc \u0111\u1EA9y \u0111\u1ED5i m\u1EDBi.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ki\u1EC3m to\xE1n & \u0110\u1ECBnh chu\u1EA9n", desc: "R\xE0 so\xE1t to\xE0n b\u1ED9 ch\u1EC9 s\u1ED1 c\u0169, ph\u1ECFng v\u1EA5n Ban Gi\xE1m \u0111\u1ED1c v\xE0 x\xE1c \u0111\u1ECBnh b\u1ED9 ch\u1EC9 s\u1ED1 c\u1ED1t l\xF5i c\xE2n b\u1EB1ng." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF Khung OKR/KPI", desc: "Ph\xE2n t\u1EA7ng m\u1EE5c ti\xEAu, x\xE2y d\u1EF1ng tr\u1ECDng s\u1ED1, t\u1EEB \u0111i\u1EC3n c\xF4ng th\u1EE9c v\xE0 c\u01A1 ch\u1EBF \u0111\xE1nh gi\xE1 c\xF4ng b\u1EB1ng." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "S\u1ED1 h\xF3a & T\u1EF1 \u0111\u1ED9ng Dashboard", desc: "K\u1EBFt n\u1ED1i lu\u1ED3ng d\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng v\u1EC1 Power BI v\xE0 ki\u1EC3m th\u1EED \u0111\u1ED9 ch\xEDnh x\xE1c s\u1ED1 li\u1EC7u 99.9%." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Ch\u1EA1y th\u1EED & Hi\u1EC7u chu\u1EA9n", desc: "\xC1p d\u1EE5ng th\u1EED nghi\u1EC7m 1 chu k\u1EF3, thu th\u1EADp ph\u1EA3n h\u1ED3i tuy\u1EBFn \u0111\u1EA7u v\xE0 tinh ch\u1EC9nh ng\u01B0\u1EE1ng m\u1EE5c ti\xEAu." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "V\u1EADn h\xE0nh & Coaching", desc: "\xC1p d\u1EE5ng ch\xEDnh th\u1EE9c g\u1EAFn v\u1EDBi th\u01B0\u1EDFng minh b\u1EA1ch, nh\u1ECBp giao ban tu\u1EA7n v\xE0 k\xE8m c\u1EB7p 1-1." }
      ],
      outro: "M\u1ECDi thay \u0111\u1ED5i v\u1EC1 tr\u1ECDng s\u1ED1 ho\u1EB7c c\xF4ng th\u1EE9c ch\u1EC9 s\u1ED1 \u0111\u1EC1u \u0111\u01B0\u1EE3c ki\u1EC3m th\u1EED t\xE1c \u0111\u1ED9ng th\u1EF1c \u0111\u1ECBa v\xE0 c\xF4ng b\u1ED1 tr\u01B0\u1EDBc t\u1ED1i thi\u1EC3u 15 ng\xE0y tr\u01B0\u1EDBc khi \xE1p d\u1EE5ng t\xEDnh l\u01B0\u01A1ng th\u01B0\u1EDFng."
    },
    metrics: {
      intro: "H\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng c\u1EE7a d\u1EF1 \xE1n ki\u1EC3m so\xE1t song song ch\u1EA5t l\u01B0\u1EE3ng ch\xEDnh b\u1EA3n th\xE2n b\u1ED9 KPI/OKR v\xE0 k\u1EBFt qu\u1EA3 b\u1EE9t ph\xE1 v\u1EADn h\xE0nh sau tri\u1EC3n khai.",
      table: [
        { category: "\u0110\u1ED9 ph\u1EE7 & \u0110\u1ED3ng b\u1ED9 OKR", indicators: "100% nh\xF3m c\xF3 OKR g\u1EAFn m\u1EE5c ti\xEAu c\xF4ng ty, \u2265 85% KR ho\xE0n th\xE0nh \u0111\xFAng h\u1EA1n" },
        { category: "Hi\u1EC7u qu\u1EA3 T\u1EF1 \u0111\u1ED9ng h\xF3a B\xE1o c\xE1o", indicators: "100% ch\u1EC9 s\u1ED1 l\xEAn Dashboard realtime, \u0111\u1ED9 tr\u1EC5 d\u1EEF li\u1EC7u < 15 ph\xFAt" },
        { category: "T\u0103ng tr\u01B0\u1EDFng N\u0103ng su\u1EA5t", indicators: "+25% s\u1ED1 ticket/cu\u1ED9c g\u1ECDi x\u1EED l\xFD chu\u1EA9n x\xE1c m\u1ED7i nh\xE2n vi\xEAn/ng\xE0y" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\u1EA3n \u1EE9ng S\u1EF1 c\u1ED1", indicators: "Gi\u1EA3m 35% th\u1EDDi gian x\u1EED l\xFD \u0111i\u1EC3m ngh\u1EBDn v\u1EADn h\xE0nh ph\xE1t sinh" },
        { category: "C\xE2n b\u1EB1ng Ch\u1EA5t l\u01B0\u1EE3ng D\u1ECBch v\u1EE5", indicators: "CSAT \u2265 96%, FCR \u2265 85%, QA Score \u2265 94% \u0111i k\xE8m SLA \u1ED5n \u0111\u1ECBnh" },
        { category: "M\u1EE9c \u0111\u1ED9 Minh b\u1EA1ch Nh\xE2n s\u1EF1", indicators: "100% nh\xE2n s\u1EF1 theo d\xF5i ch\u1EC9 s\u1ED1 h\u1EB1ng ng\xE0y, < 1% khi\u1EBFu n\u1EA1i ch\u1ED1t s\u1ED1 li\u1EC7u" },
        { category: "Hi\u1EC7u qu\u1EA3 \u0110\u1ED1i t\xE1c BPO", indicators: "100% BPO v\u1EADn h\xE0nh chung chu\u1EA9n t\u1EEB \u0111i\u1EC3n KPI, ch\xEAnh l\u1EC7ch ch\u1EA5t l\u01B0\u1EE3ng < 3%" }
      ],
      outro: "C\xE1c ch\u1EC9 s\u1ED1 \u0111\u01B0\u1EE3c \u0111\u1ED1i chi\u1EBFu t\u1EF1 \u0111\u1ED9ng h\xE0ng ng\xE0y tr\xEAn Power BI v\xE0 nghi\u1EC7m thu \u0111\u1ED9c l\u1EADp b\u1EDFi b\u1ED9 ph\u1EADn QA & Nh\xE2n s\u1EF1 v\xE0o cu\u1ED1i m\u1ED7i th\xE1ng."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng b\u1ED9 ph\u1EADn CX / \u0110i\u1EC1u h\xE0nh CSKH d\u1EABn d\u1EAFt tr\u1EF1c ti\u1EBFp to\xE0n b\u1ED9 qu\xE1 tr\xECnh chu\u1EA9n h\xF3a m\u1EE5c ti\xEAu, tr\xE1ch nhi\u1EC7m tr\u1ECDng t\xE2m bao g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh h\u01B0\u1EDBng", desc: "K\u1EBFt n\u1ED1i t\u1EA7m nh\xECn Ban Gi\xE1m \u0111\u1ED1c th\xE0nh h\u1EC7 th\u1ED1ng OKR v\xE0 nguy\xEAn t\u1EAFc c\xE2n b\u1EB1ng KPI cho to\xE0n kh\u1ED1i." },
        { role: "Ki\u1EBFn tr\xFAc", desc: "Thi\u1EBFt k\u1EBF c\u1EA5u tr\xFAc tr\u1ECDng s\u1ED1, t\u1EEB \u0111i\u1EC3n c\xF4ng th\u1EE9c v\xE0 quy t\u1EAFc ch\u1EA5m \u0111i\u1EC3m c\xF4ng b\u1EB1ng gi\u1EEFa c\xE1c k\xEAnh." },
        { role: "\u0110\u1ED3ng b\u1ED9 d\u1EEF li\u1EC7u", desc: "Ph\u1ED1i h\u1EE3p kh\u1ED1i C\xF4ng ngh\u1EC7 & D\u1EEF li\u1EC7u thi\u1EBFt l\u1EADp ki\u1EBFn tr\xFAc b\xE1o c\xE1o th\u1EDDi gian th\u1EF1c tin c\u1EADy." },
        { role: "\u0110i\u1EC1u ph\u1ED1i BPO", desc: "\u0110\u01B0a chu\u1EA9n KPI/SLA v\xE0o \u0111i\u1EC1u kho\u1EA3n qu\u1EA3n tr\u1ECB v\xE0 c\u01A1 ch\u1EBF \u0111\xE1nh gi\xE1 \u0111\u1ED1i t\xE1c thu\xEA ngo\xE0i." },
        { role: "Truy\u1EC1n th\xF4ng", desc: "Gi\u1EA3i th\xEDch r\xF5 \xFD ngh\u0129a t\u1EEBng ch\u1EC9 s\u1ED1 \u0111\u1EC3 \u0111\u1ED9i ng\u0169 hi\u1EC3u v\xE0 \u0111\u1ED3ng thu\u1EADn thay v\xEC \xE1p l\u1EF1c \u0111\u1ED1i ph\xF3." },
        { role: "Hu\u1EA5n luy\u1EC7n", desc: "\u0110\xE0o t\u1EA1o c\u1EA5p Team Lead s\u1EED d\u1EE5ng d\u1EEF li\u1EC7u ch\u1EC9 s\u1ED1 l\xE0m c\xF4ng c\u1EE5 Coaching ph\xE1t tri\u1EC3n nh\xE2n vi\xEAn." },
        { role: "Hi\u1EC7u chu\u1EA9n", desc: "Gi\xE1m s\xE1t ph\u1EA3n \u1EE9ng v\u1EADn h\xE0nh v\xE0 tinh ch\u1EC9nh k\u1ECBp th\u1EDDi c\xE1c ch\u1EC9 s\u1ED1 l\u1EC7ch chu\u1EA9n theo t\u1EEBng qu\xFD." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng KPI/OKR \u0111\u1ED3ng b\u1ED9 mang l\u1EA1i s\u1EF1 chuy\u1EC3n bi\u1EBFn r\xF5 n\xE9t t\u1EEB t\u01B0 duy qu\u1EA3n l\xFD \u0111\u1EBFn k\u1EBFt qu\u1EA3 th\u1EF1c thi h\xE0ng ng\xE0y:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "M\u1ECDi nh\xF3m t\u1EEB n\u1ED9i b\u1ED9 \u0111\u1EBFn BPO nh\xECn v\u1EC1 m\u1ED9t h\u01B0\u1EDBng chung, ch\u1EA5m d\u1EE9t t\xECnh tr\u1EA1ng m\u1EA1nh ai n\u1EA5y ch\u1EA1y." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Ph\xE1t hi\u1EC7n s\u1EDBm bi\u1EBFn \u0111\u1ED9ng t\u1EA3i v\xE0 gi\u1EA3m 35% th\u1EDDi gian x\u1EED l\xFD s\u1EF1 c\u1ED1 ph\xE1t sinh trong ca tr\u1EF1c." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "100% nh\xE2n vi\xEAn t\u1EF1 gi\xE1c theo d\xF5i ti\u1EBFn \u0111\u1ED9 m\u1ED7i ng\xE0y, t\u0103ng 25% n\u0103ng su\u1EA5t nh\u1EDD ph\u1EA3n h\u1ED3i minh b\u1EA1ch." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Lo\u1EA1i b\u1ECF b\xE1o c\xE1o Excel th\u1EE7 c\xF4ng nh\u1EDD h\u1EC7 th\u1ED1ng Power BI realtime ch\xEDnh x\xE1c v\xE0 truy xu\u1EA5t t\u1EE9c th\xEC." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Kh\xF4ng c\xF2n hi\u1EC7n t\u01B0\u1EE3ng nh\xE2n vi\xEAn c\u1EAFt ng\u1EAFn cu\u1ED9c g\u1ECDi g\xE2y \u1EE9c ch\u1EBF; tr\u1EA3i nghi\u1EC7m \u0111\u1ED3ng \u0111\u1EC1u v\xE0 tr\u1ECDn v\u1EB9n h\u01A1n." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ban l\xE3nh \u0111\u1EA1o n\u1EAFm b\u1EE9c tranh chi ph\xED \u2013 hi\u1EC7u qu\u1EA3 d\u1ECBch v\u1EE5 theo th\u1EDDi gian th\u1EF1c \u0111\u1EC3 quy\u1EBFt \u0111\u1ECBnh \u0111\u1EA7u t\u01B0 ch\xEDnh x\xE1c." }
      ],
      outro: "B\u1ED9 khung KPI/OKR v\xE0 h\u1EC7 th\u1ED1ng Dashboard tr\u1EDF th\xE0nh t\xE0i s\u1EA3n \u0111i\u1EC1u h\xE0nh l\xF5i \u0111\u01B0\u1EE3c duy tr\xEC xuy\xEAn su\u1ED1t qua nhi\u1EC1u chu k\u1EF3 t\u0103ng tr\u01B0\u1EDFng."
    },
    philosophy: {
      paragraphs: [
        "Ch\u1EC9 s\u1ED1 KPI kh\xF4ng ph\u1EA3i l\xE0 c\xE2y g\u1EADy \u0111\u1EC3 ki\u1EC3m so\xE1t hay t\u1EA1o \xE1p l\u1EF1c c\u01A1 h\u1ECDc l\xEAn nh\xE2n vi\xEAn, m\xE0 l\xE0 chi\u1EBFc la b\xE0n gi\xFAp c\u1EA3 \u0111\u1ED9i ng\u0169 bi\u1EBFt m\xECnh \u0111ang \u1EDF \u0111\xE2u v\xE0 c\u1EA7n \u0111i\u1EC1u ch\u1EC9nh \u0111i\u1EC1u g\xEC \u0111\u1EC3 ph\u1EE5c v\u1EE5 kh\xE1ch h\xE0ng t\u1ED1t h\u01A1n.",
        "Khi m\u1ED9t b\u1ED9 ch\u1EC9 s\u1ED1 b\u1ECB thi\u1EBFt k\u1EBF thi\xEAn l\u1EC7ch ch\u1EC9 \u0111o t\u1ED1c \u0111\u1ED9 ho\u1EB7c s\u1EA3n l\u01B0\u1EE3ng, n\xF3 s\u1EBD v\xF4 t\xECnh ph\xE1 h\u1EE7y s\u1EF1 th\u1EA5u c\u1EA3m. Ch\u1EC9 khi t\u1ED1c \u0111\u1ED9 \u0111i \u0111\xF4i v\u1EDBi ch\u1EA5t l\u01B0\u1EE3ng gi\u1EA3i quy\u1EBFt ngay l\u1EA7n \u0111\u1EA7u v\xE0 c\u1EA3m x\xFAc kh\xE1ch h\xE0ng, hi\u1EC7u su\u1EA5t m\u1EDBi th\u1EF1c s\u1EF1 b\u1EC1n v\u1EEFng.",
        "Minh b\u1EA1ch d\u1EEF li\u1EC7u theo th\u1EDDi gian th\u1EF1c l\xE0 ch\xECa kh\xF3a x\xE2y d\u1EF1ng l\xF2ng tin: nh\xE2n vi\xEAn tin v\xE0o s\u1EF1 c\xF4ng b\u1EB1ng c\u1EE7a t\u1ED5 ch\u1EE9c, c\xF2n l\xE3nh \u0111\u1EA1o tin v\xE0o s\u1EE9c kh\u1ECFe th\u1EF1c s\u1EF1 c\u1EE7a h\u1EC7 th\u1ED1ng d\u1ECBch v\u1EE5."
      ],
      coreMessage: "M\u1EE5c ti\xEAu r\xF5 r\xE0ng, d\u1EEF li\u1EC7u minh b\u1EA1ch, v\u1EADn h\xE0nh \u0111\u1ED9t ph\xE1."
    }
  },
  p3_2: {
    subtitleEn: "Agile CS Operations Project Management & Continuous Improvement",
    tagline: "\u0110i\u1EC1u h\xE0nh khoa h\u1ECDc \u2013 Tr\u1EF1c quan h\xF3a lu\u1ED3ng vi\u1EC7c \u2013 Ki\u1EC3m so\xE1t ti\u1EBFn \u0111\u1ED9 \u2013 T\u1ED1i \u01B0u gi\xE1 tr\u1ECB li\xEAn ph\xF2ng ban.",
    overview: [
      "Qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n v\xE0 c\u1EA3i ti\u1EBFn v\u1EADn h\xE0nh CSKH l\xE0 ch\u01B0\u01A1ng tr\xECnh thi\u1EBFt l\u1EADp k\u1EF7 lu\u1EADt th\u1EF1c thi cho to\xE0n b\u1ED9 chu\u1ED7i s\xE1ng ki\u1EBFn n\xE2ng c\u1EA5p h\u1EA1 t\u1EA7ng, quy tr\xECnh v\xE0 c\xF4ng c\u1EE5 d\u1ECBch v\u1EE5 kh\xE1ch h\xE0ng theo ph\u01B0\u01A1ng ph\xE1p lu\u1EADn Agile/Kanban, gi\xFAp ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD ti\u1EBFn \u0111\u1ED9, ngu\u1ED3n l\u1EF1c v\xE0 kh\u1ED1i l\u01B0\u1EE3ng c\xF4ng vi\u1EC7c \u0111ang th\u1EF1c hi\u1EC7n (WIP).",
      "Thay v\xEC \u0111\u1EC3 c\xE1c \u0111\u1EC1 xu\u1EA5t c\u1EA3i ti\u1EBFn b\u1ECB ch\xECm gi\u1EEFa \xE1p l\u1EF1c tr\u1EF1c t\u1ED5ng \u0111\xE0i h\u1EB1ng ng\xE0y, d\u1EF1 \xE1n x\xE2y d\u1EF1ng c\u01A1 ch\u1EBF qu\u1EA3n tr\u1ECB danh m\u1EE5c s\xE1ng ki\u1EBFn b\xE0i b\u1EA3n t\u1EEB kh\xE2u l\u1EADp Project Charter, ph\xE2n t\xE1ch Sprint, gi\u1EDBi h\u1EA1n WIP tr\xEAn b\u1EA3ng Kanban \u0111\u1EBFn \u0111\xE1nh gi\xE1 ROI sau khi b\xE0n giao v\xE0o v\u1EADn h\xE0nh chu\u1EA9n.",
      "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD D\u1EF1 \xE1n / Tr\u01B0\u1EDFng d\u1EF1 \xE1n CSKH, tr\u1ECDng t\xE2m l\xE0 l\xE0m c\u1EA7u n\u1ED1i \u0111i\u1EC1u ph\u1ED1i gi\u1EEFa CSKH v\u1EDBi IT, Product, Ph\xE1p ch\u1EBF v\xE0 \u0110\u1ED1i t\xE1c, \u0111\u1EA3m b\u1EA3o >15 d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng ban ho\xE0n th\xE0nh \u0111\xFAng cam k\u1EBFt v\xE0 r\xFAt ng\u1EAFn t\u1EDBi 70% chu k\u1EF3 tri\u1EC3n khai."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi chu\u1EA9n h\xF3a n\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n chuy\xEAn bi\u1EC7t trong kh\u1ED1i CSKH, c\xE1c s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn th\u01B0\u1EDDng b\u1ECB \u0111\xECnh tr\u1EC7 b\u1EDFi 7 r\xE0o c\u1EA3n v\u1EADn h\xE0nh ph\u1ED5 bi\u1EBFn:",
      challenges: [
        "C\xE1c d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn quy tr\xECnh ho\u1EB7c t\xEDch h\u1EE3p c\xF4ng c\u1EE5 th\u01B0\u1EDDng xuy\xEAn tr\u1EC5 h\u1EA1n do thi\u1EBFu ng\u01B0\u1EDDi ch\u1ECBu tr\xE1ch nhi\u1EC7m \u0111\u1EA7u m\u1ED1i (Project Owner).",
        "Y\xEAu c\u1EA7u nghi\u1EC7p v\u1EE5 g\u1EEDi sang kh\u1ED1i IT/Product m\xF4 t\u1EA3 chung chung, thi\u1EBFu User Story v\xE0 ti\xEAu ch\xED nghi\u1EC7m thu khi\u1EBFn ph\u1EA3i s\u1EEDa \u0111i s\u1EEDa l\u1EA1i.",
        "Nh\xE2n s\u1EF1 key-person v\u1EEBa ph\u1EA3i g\xE1nh ca tr\u1EF1c v\u1EADn h\xE0nh v\u1EEBa l\xE0m d\u1EF1 \xE1n d\u1EABn \u0111\u1EBFn qu\xE1 t\u1EA3i, ki\u1EC7t s\u1EE9c v\xE0 b\u1ECF d\u1EDF gi\u1EEFa ch\u1EEBng.",
        "T\xECnh tr\u1EA1ng \xF4m \u0111\u1ED3m qu\xE1 nhi\u1EC1u \u0111\u1EA7u vi\u1EC7c song song (WIP cao) khi\u1EBFn h\xE0ng ch\u1EE5c s\xE1ng ki\u1EBFn kh\u1EDFi \u0111\u1ED9ng nh\u01B0ng r\u1EA5t \xEDt d\u1EF1 \xE1n v\u1EC1 \u0111\xEDch.",
        "Thi\u1EBFu c\xF4ng c\u1EE5 tr\u1EF1c quan theo d\xF5i ti\u1EBFn \u0111\u1ED9 v\xE0 c\u1EA3nh b\xE1o \u0111i\u1EC3m ngh\u1EBDn li\xEAn ph\xF2ng ban theo th\u1EDDi gian th\u1EF1c.",
        "S\u1EA3n ph\u1EA9m d\u1EF1 \xE1n sau khi ho\xE0n th\xE0nh kh\xF4ng c\xF3 giai \u0111o\u1EA1n Hypercare theo d\xF5i th\u1EF1c \u0111\u1ECBa n\xEAn nhanh ch\xF3ng b\u1ECB \u0111\u1ED9i ng\u0169 quay v\u1EC1 c\xE1ch l\xE0m c\u0169.",
        "Kh\xF4ng \u0111o l\u01B0\u1EDDng t\xE1c \u0111\u1ED9ng tr\u01B0\u1EDBc \u2013 sau khi\u1EBFn Ban Gi\xE1m \u0111\u1ED1c kh\xF3 \u0111\xE1nh gi\xE1 hi\u1EC7u qu\u1EA3 \u0111\u1EA7u t\u01B0 c\u1EE7a c\xE1c s\xE1ng ki\u1EBFn CSKH."
      ],
      challengeTitles: [
        "Tr\u1EC5 h\u1EA1n li\xEAn mi\xEAn",
        "Y\xEAu c\u1EA7u thi\u1EBFu r\xF5",
        "Xung \u0111\u1ED9t ca tr\u1EF1c",
        "Qu\xE1 t\u1EA3i \u0111\u1EA7u vi\u1EC7c",
        "M\xF9 \u0111i\u1EC3m ngh\u1EBDn",
        "R\u01A1i r\u1EE5ng b\xE0n giao",
        "Thi\u1EBFu \u0111o ROI"
      ],
      conclusion: "C\u1EA7n thi\u1EBFt l\u1EADp m\xF4 h\xECnh PMO tinh g\u1ECDn ngay trong ph\xF2ng CSKH k\u1EBFt h\u1EE3p b\u1EA3ng Kanban minh b\u1EA1ch, nh\u1ECBp h\u1ECDp Agile k\u1EF7 lu\u1EADt v\xE0 ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD WIP Limit."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu k\u1EF7 lu\u1EADt tri\u1EC3n khai",
        items: [
          "Chu\u1EA9n h\xF3a 100% quy tr\xECnh kh\u1EDFi t\u1EA1o, ph\xEA duy\u1EC7t v\xE0 theo d\xF5i d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn b\u1EB1ng Project Charter th\u1ED1ng nh\u1EA5t.",
          "\u0110\u1EA1t t\u1EF7 l\u1EC7 ho\xE0n th\xE0nh \u0111\xFAng h\u1EA1n \u2265 95% cho to\xE0n b\u1ED9 danh m\u1EE5c d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng ban.",
          "Thi\u1EBFt l\u1EADp ranh gi\u1EDBi ngu\u1ED3n l\u1EF1c r\xF5 r\xE0ng gi\u1EEFa v\u1EADn h\xE0nh th\u01B0\u1EDDng nh\u1EADt (BAU) v\xE0 d\u1EF1 \xE1n chuy\u1EC3n \u0111\u1ED5i (Run vs. Change)."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1c \u0111\u1ED9 & linh ho\u1EA1t",
        items: [
          "\xC1p d\u1EE5ng b\u1EA3ng Kanban tr\xEAn Jira/Trello v\u1EDBi WIP Limit gi\xFAp r\xFAt ng\u1EAFn chu k\u1EF3 ho\xE0n th\xE0nh t\xEDnh n\u0103ng (Lead Time) t\u1EEB 60 ng\xE0y xu\u1ED1ng d\u01B0\u1EDBi 20 ng\xE0y.",
          "Chia nh\u1ECF c\xE1c g\xF3i c\u1EA3i ti\u1EBFn l\u1EDBn th\xE0nh c\xE1c Sprint 2 tu\u1EA7n \u0111\u1EC3 t\u1EA1o ra gi\xE1 tr\u1ECB b\xE0n giao nhanh v\xE0 ki\u1EC3m th\u1EED s\u1EDBm.",
          "X\xF3a b\u1ECF \u0111\u1ED9 tr\u1EC5 ph\u1ED1i h\u1EE3p gi\u1EEFa CSKH \u2013 Product \u2013 IT th\xF4ng qua quy chu\u1EA9n t\xE0i li\u1EC7u BRD/UAT tinh g\u1ECDn."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu chuy\u1EC3n giao b\u1EC1n v\u1EEFng",
        items: [
          "100% d\u1EF1 \xE1n ho\xE0n t\u1EA5t \u0111\u1EC1u ph\u1EA3i qua nghi\u1EC7m thu UAT th\u1EF1c t\u1EBF, \u0111\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 v\xE0 theo d\xF5i \u1ED5n \u0111\u1ECBnh 14\u201330 ng\xE0y sau Go-live.",
          "\u0110o l\u01B0\u1EDDng \u0111\u1EA7y \u0111\u1EE7 hi\u1EC7u qu\u1EA3 \u0111\u1ECBnh l\u01B0\u1EE3ng (gi\u1EDD c\xF4ng ti\u1EBFt ki\u1EC7m, gi\u1EA3m AHT/ticket, t\u0103ng CSAT) cho t\u1EEBng d\u1EF1 \xE1n.",
          "X\xE2y d\u1EF1ng \u0111\u1ED9i ng\u0169 Tr\u01B0\u1EDFng nh\xF3m/Chuy\xEAn vi\xEAn n\xF2ng c\u1ED1t c\xF3 t\u01B0 duy qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n chuy\xEAn nghi\u1EC7p."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt l\u1EADp khung Qu\u1EA3n tr\u1ECB Danh m\u1EE5c S\xE1ng ki\u1EBFn (CS PMO)",
        intro: "Chu\u1EA9n h\xF3a quy tr\xECnh ti\u1EBFp nh\u1EADn \xFD t\u01B0\u1EDFng, ch\u1EA5m \u0111i\u1EC3m \u01B0u ti\xEAn v\xE0 ph\xEA duy\u1EC7t tri\u1EC3n khai cho m\u1ECDi \u0111\u1EC1 xu\u1EA5t c\u1EA3i ti\u1EBFn.",
        tasks: [
          "X\xE2y d\u1EF1ng bi\u1EC3u m\u1EABu ti\u1EBFp nh\u1EADn s\xE1ng ki\u1EBFn (Initiative Intake) t\u1EEB tuy\u1EBFn \u0111\u1EA7u, QA, Team Lead v\xE0 c\xE1c ph\xF2ng ban.",
          "\xC1p d\u1EE5ng ma tr\u1EADn ch\u1EA5m \u0111i\u1EC3m \u01B0u ti\xEAn Impact vs. Effort (T\xE1c \u0111\u1ED9ng/N\u1ED7 l\u1EF1c) \u0111\u1EC3 ch\u1ECDn \u0111\xFAng vi\u1EC7c mang l\u1EA1i gi\xE1 tr\u1ECB l\u1EDBn nh\u1EA5t.",
          "Ban h\xE0nh m\u1EABu Project Charter 1 trang x\xE1c \u0111\u1ECBnh r\xF5 M\u1EE5c ti\xEAu, Ph\u1EA1m vi, M\u1ED1c th\u1EDDi gian, RACI v\xE0 Ti\xEAu ch\xED th\xE0nh c\xF4ng.",
          "Ph\xE2n lo\u1EA1i d\u1EF1 \xE1n theo 3 c\u1EA5p \u0111\u1ED9 (Quick-win <2 tu\u1EA7n, D\u1EF1 \xE1n ph\xF2ng ban, D\u1EF1 \xE1n li\xEAn ph\xF2ng ban chi\u1EBFn l\u01B0\u1EE3c).",
          "Thi\u1EBFt l\u1EADp l\u1ECBch r\xE0 so\xE1t danh m\u1EE5c d\u1EF1 \xE1n h\xE0ng th\xE1ng c\xF9ng L\xE3nh \u0111\u1EA1o kh\u1ED1i."
        ],
        deliverable: "Khung qu\u1EA3n tr\u1ECB danh m\u1EE5c CS PMO, Ma tr\u1EADn \u01B0u ti\xEAn v\xE0 B\u1ED9 m\u1EABu Project Charter chu\u1EA9n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "X\xE2y d\u1EF1ng b\u1EA3ng Kanban & ki\u1EC3m so\xE1t WIP tr\xEAn Jira/Trello",
        intro: "Tr\u1EF1c quan h\xF3a to\xE0n b\u1ED9 lu\u1ED3ng c\xF4ng vi\u1EC7c t\u1EEB l\xFAc h\xECnh th\xE0nh \xFD t\u01B0\u1EDFng \u0111\u1EBFn khi nghi\u1EC7m thu th\u1EF1c t\u1EBF.",
        tasks: [
          "Thi\u1EBFt k\u1EBF c\xE1c c\u1ED9t tr\u1EA1ng th\xE1i chu\u1EA9n: Backlog \u2192 Refinement \u2192 In Progress \u2192 UAT Testing \u2192 Training/Rollout \u2192 Done.",
          "Thi\u1EBFt l\u1EADp gi\u1EDBi h\u1EA1n WIP Limit cho t\u1EEBng nh\xF3m ph\u1EE5 tr\xE1ch nh\u1EB1m tri\u1EC7t ti\xEAu t\xECnh tr\u1EA1ng l\xE0m d\u1EDF dang qu\xE1 nhi\u1EC1u vi\u1EC7c.",
          "G\u1EAFn nh\xE3n ph\xE2n lo\u1EA1i theo m\u1EA3ng t\xE1c \u0111\u1ED9ng (SOP, C\xF4ng ngh\u1EC7, \u0110\xE0o t\u1EA1o, Tr\u1EA3i nghi\u1EC7m) v\xE0 m\u1EE9c \u0111\u1ED9 kh\u1EA9n c\u1EA5p.",
          "T\xEDch h\u1EE3p t\u1EF1 \u0111\u1ED9ng nh\u1EAFc h\u1EA1n ho\xE0n th\xE0nh v\xE0 c\u1EA3nh b\xE1o c\xE1c th\u1EBB c\xF4ng vi\u1EC7c b\u1ECB k\u1EB9t (Blocked) qu\xE1 48 gi\u1EDD.",
          "C\xF4ng khai quy\u1EC1n xem b\u1EA3ng ti\u1EBFn \u0111\u1ED9 cho to\xE0n b\u1ED9 c\xE1c b\xEAn li\xEAn quan \u0111\u1EC3 t\u0103ng t\xEDnh t\u1EF1 ch\u1ECBu tr\xE1ch nhi\u1EC7m."
        ],
        note: 'Nguy\xEAn t\u1EAFc v\xE0ng \u0111\u01B0\u1EE3c \xE1p d\u1EE5ng l\xE0 "Stop starting, start finishing" \u2014 \u01B0u ti\xEAn d\u1EE9t \u0111i\u1EC3m th\u1EBB \u0111ang ch\u1EA1y tr\u01B0\u1EDBc khi m\u1EDF th\u1EBB m\u1EDBi.',
        deliverable: "H\u1EC7 th\u1ED1ng b\u1EA3ng Kanban v\u1EADn h\xE0nh t\u1EADp trung v\xE0 Quy \u01B0\u1EDBc qu\u1EA3n l\xFD lu\u1ED3ng vi\u1EC7c Jira/Trello."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Chu\u1EA9n h\xF3a \u0111\u1EB7c t\u1EA3 nghi\u1EC7p v\u1EE5 (BRD) & k\u1ECBch b\u1EA3n ki\u1EC3m th\u1EED (UAT)",
        intro: "N\xE2ng cao ch\u1EA5t l\u01B0\u1EE3ng giao ti\u1EBFp k\u1EF9 thu\u1EADt gi\xFAp kh\u1ED1i IT/Product hi\u1EC3u \u0111\xFAng ngay l\u1EA7n \u0111\u1EA7u y\xEAu c\u1EA7u c\u1EE7a CSKH.",
        tasks: [
          "Thi\u1EBFt k\u1EBF m\u1EABu t\xE0i li\u1EC7u Y\xEAu c\u1EA7u Nghi\u1EC7p v\u1EE5 (BRD) v\xE0 User Story chu\u1EA9n cho c\xE1c b\xE0i to\xE1n t\u1ED5ng \u0111\xE0i, CRM v\xE0 b\xE1o c\xE1o.",
          "V\u1EBD l\u01B0u \u0111\u1ED3 quy tr\xECnh AS-IS v\xE0 TO-BE gi\xFAp l\u1EADp tr\xECnh vi\xEAn nh\xECn r\xF5 \u0111i\u1EC3m thay \u0111\u1ED5i c\u1EE7a thao t\xE1c Agent.",
          "So\u1EA1n b\u1ED9 Test Case UAT bao ph\u1EE7 c\u1EA3 tr\u01B0\u1EDDng h\u1EE3p chu\u1EA9n, ngo\u1EA1i l\u1EC7, t\u1EA3i cao v\xE0 ph\xE2n quy\u1EC1n b\u1EA3o m\u1EADt.",
          "T\u1ED5 ch\u1EE9c bu\u1ED5i Grooming \u0111\u1ECBnh k\u1EF3 gi\u1EEFa CS BA/Lead v\xE0 Product Owner \u0111\u1EC3 l\xE0m r\xF5 chi ti\u1EBFt tr\u01B0\u1EDBc khi \u0111\u01B0a v\xE0o Sprint.",
          "L\u01B0u tr\u1EEF t\u1EADp trung to\xE0n b\u1ED9 l\u1ECBch s\u1EED thay \u0111\u1ED5i phi\xEAn b\u1EA3n t\xE0i li\u1EC7u tr\xEAn Confluence/Notion."
        ],
        deliverable: "Th\u01B0 vi\u1EC7n m\u1EABu BRD, User Story CSKH v\xE0 Quy tr\xECnh ki\u1EC3m th\u1EED UAT tr\u01B0\u1EDBc Go-live."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "V\u1EADn h\xE0nh nh\u1ECBp \u0111i\u1EC1u h\xE0nh Agile & th\xE1o g\u1EE1 \u0111i\u1EC3m ngh\u1EBDn",
        intro: "Duy tr\xEC nh\u1ECBp \u0111\u1ED9 th\u1EF1c thi \u1ED5n \u0111\u1ECBnh v\xE0 ph\u1EA3n \u1EE9ng nhanh tr\u01B0\u1EDBc c\xE1c v\u1EA5n \u0111\u1EC1 ph\xE1t sinh gi\u1EEFa ch\u1EEBng.",
        tasks: [
          "T\u1ED5 ch\u1EE9c Daily/Bi-weekly Standup 15 ph\xFAt r\xE0 so\xE1t ti\u1EBFn \u0111\u1ED9 c\xE1c th\u1EBB \u0111ang ch\u1EA1y v\xE0 x\u1EED l\xFD ngay c\xE1c r\xE0o c\u1EA3n (Blockers).",
          "Ch\u1EE7 tr\xEC Sprint Planning \u0111\u1EA7u chu k\u1EF3 \u0111\u1EC3 th\u1ED1ng nh\u1EA5t cam k\u1EBFt b\xE0n giao kh\u1EA3 thi v\u1EDBi n\u0103ng l\u1EF1c \u0111\u1ED9i ng\u0169.",
          "Th\u1EF1c hi\u1EC7n Sprint Review demo tr\u1EF1c ti\u1EBFp k\u1EBFt qu\u1EA3 cho Ban \u0111i\u1EC1u h\xE0nh v\xE0 ng\u01B0\u1EDDi d\xF9ng th\u1EED nghi\u1EC7m.",
          "Thi\u1EBFt l\u1EADp \u0111\u01B0\u1EDDng d\xE2y leo thang nhanh t\u1EDBi Tr\u01B0\u1EDFng kh\u1ED1i IT/V\u1EADn h\xE0nh khi ph\u1EE5 thu\u1ED9c k\u1EF9 thu\u1EADt b\u1ECB tr\u1EC5 cam k\u1EBFt.",
          "C\u1EADp nh\u1EADt bi\u1EC3u \u0111\u1ED3 ti\u1EBFn \u0111\u1ED9 (Burndown / Lead Time) minh b\u1EA1ch sau m\u1ED7i chu k\u1EF3 Sprint 2 tu\u1EA7n."
        ],
        deliverable: "L\u1ECBch nghi th\u1EE9c \u0111i\u1EC1u h\xE0nh Agile chu\u1EA9n v\xE0 Bi\xEAn b\u1EA3n theo d\xF5i th\xE1o g\u1EE1 Blockers xuy\xEAn su\u1ED1t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "C\xE2n \u0111\u1ED1i ngu\u1ED3n l\u1EF1c ca tr\u1EF1c & qu\u1EA3n tr\u1ECB r\u1EE7i ro d\u1EF1 \xE1n",
        intro: "B\u1EA3o v\u1EC7 ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 tuy\u1EBFn \u0111\u1EA7u song song v\u1EDBi vi\u1EC7c \u0111\u1EA3m b\u1EA3o ti\u1EBFn \u0111\u1ED9 c\u1EE7a c\xE1c d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p B\u1ED9 ph\u1EADn WFM (Workforce Management) c\u1EA5p qu\u1EF9 gi\u1EDD t\xE1ch ca (Off-phone hours) c\u1ED1 \u0111\u1ECBnh cho nh\xE2n s\u1EF1 tham gia d\u1EF1 \xE1n.",
          "L\u1EADp s\u1ED5 \u0111\u0103ng k\xFD r\u1EE7i ro (Risk Register) d\u1EF1 b\xE1o c\xE1c t\xECnh hu\u1ED1ng tr\u1EC5 ti\u1EBFn \u0111\u1ED9, xung \u0111\u1ED9t h\u1EC7 th\u1ED1ng ho\u1EB7c qu\xE1 t\u1EA3i m\xF9a cao \u0111i\u1EC3m.",
          "Chu\u1EA9n b\u1ECB s\u1EB5n ph\u01B0\u01A1ng \xE1n d\u1EF1 ph\xF2ng v\xE0 k\u1EBF ho\u1EA1ch Rollback an to\xE0n cho m\u1ECDi d\u1EF1 \xE1n li\xEAn quan \u0111\u1EBFn h\u1EA1 t\u1EA7ng t\u1ED5ng \u0111\xE0i/CRM.",
          "Lu\xE2n phi\xEAn c\u1EED \u0111\u1EA1i di\u1EC7n Team Lead v\xE0 Agent xu\u1EA5t s\u1EAFc tham gia nh\xF3m Pilot \u0111\u1EC3 gi\u1EA3m ph\u1EE5 thu\u1ED9c v\xE0o m\u1ED9t c\xE1 nh\xE2n.",
          "T\u1EA1m ho\xE3n ho\u1EB7c chia pha c\xE1c thay \u0111\u1ED5i kh\xF4ng kh\u1EA9n c\u1EA5p trong c\xE1c tu\u1EA7n cao \u0111i\u1EC3m chi\u1EBFn d\u1ECBch kinh doanh l\u1EDBn."
        ],
        deliverable: "C\u01A1 ch\u1EBF ph\xE2n b\u1ED5 qu\u1EF9 gi\u1EDD d\u1EF1 \xE1n c\xF9ng WFM v\xE0 Ma tr\u1EADn Qu\u1EA3n tr\u1ECB R\u1EE7i ro & Rollback."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Tri\u1EC3n khai th\xED \u0111i\u1EC3m (Pilot), \u0111\xE0o t\u1EA1o & Hypercare sau Go-live",
        intro: "\u0110\u1EA3m b\u1EA3o m\u1ECDi s\xE1ng ki\u1EBFn m\u1EDBi h\u1EA1 c\xE1nh an to\xE0n v\xE0o th\u1EF1c t\u1EBF v\u1EADn h\xE0nh m\xE0 kh\xF4ng g\xE2y s\u1ED1c cho \u0111\u1ED9i ng\u0169.",
        tasks: [
          "T\u1ED5 ch\u1EE9c ch\u1EA1y Pilot tr\xEAn nh\xF3m nh\u1ECF 10\u201315% nh\xE2n s\u1EF1 \u0111\u1EC3 ghi nh\u1EADn thao t\xE1c v\u01B0\u1EDBng m\u1EAFc th\u1EF1c t\u1EBF tr\u01B0\u1EDBc khi m\u1EDF r\u1ED9ng.",
          "C\u1EADp nh\u1EADt ngay t\xE0i li\u1EC7u SOP, h\u01B0\u1EDBng d\u1EABn nhanh 1 trang v\xE0 \u0111\xE0o t\u1EA1o ng\u1EAFn cho to\xE0n b\u1ED9 nh\xE2n s\u1EF1 tr\u01B0\u1EDBc ng\xE0y Go-live.",
          "Thi\u1EBFt l\u1EADp t\u1ED5 tr\u1EF1c Hypercare trong 14 ng\xE0y \u0111\u1EA7u \u0111\u1EC3 h\u1ED7 tr\u1EE3 t\u1EE9c th\xEC v\xE0 ghi nh\u1EADn l\u1ED7i ph\xE1t sinh ngo\xE0i k\u1ECBch b\u1EA3n.",
          "Theo d\xF5i s\xE1t ch\u1EC9 s\u1ED1 AHT, SLA v\xE0 t\u1EF7 l\u1EC7 tu\xE2n th\u1EE7 trong tu\u1EA7n \u0111\u1EA7u \xE1p d\u1EE5ng \u0111\u1EC3 \u0111i\u1EC1u ch\u1EC9nh k\u1ECBp th\u1EDDi.",
          "Thu th\u1EADp ph\u1EA3n h\u1ED3i tr\u1EF1c ti\u1EBFp t\u1EEB Agent xem c\xF4ng c\u1EE5/quy tr\xECnh m\u1EDBi c\xF3 th\u1EF1c s\u1EF1 gi\xFAp vi\u1EC7c d\u1EC5 h\u01A1n kh\xF4ng."
        ],
        deliverable: "Quy tr\xECnh Pilot \u2013 Rollout \u2013 Hypercare chu\u1EA9n h\xF3a v\xE0 T\xE0i li\u1EC7u h\u01B0\u1EDBng d\u1EABn chuy\u1EC3n giao."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Nghi\u1EC7m thu gi\xE1 tr\u1ECB, Retrospective & \u0111\xF3ng g\xF3i tri th\u1EE9c",
        intro: "\u0110o l\u01B0\u1EDDng th\xE0nh qu\u1EA3 th\u1EF1c s\u1EF1 sau tri\u1EC3n khai v\xE0 t\xEDch l\u0169y kinh nghi\u1EC7m c\u1EA3i ti\u1EBFn cho c\xE1c d\u1EF1 \xE1n k\u1EBF ti\u1EBFp.",
        tasks: [
          "So s\xE1nh s\u1ED1 li\u1EC7u v\u1EADn h\xE0nh 30 ng\xE0y sau Go-live so v\u1EDBi d\u1EEF li\u1EC7u n\u1EC1n (Baseline) \u0111\u1EC3 x\xE1c nh\u1EADn ROI d\u1EF1 \xE1n.",
          "T\u1ED5 ch\u1EE9c h\u1ECDp Retrospective sau m\u1ED7i d\u1EF1 \xE1n l\u1EDBn \u0111\u1EC3 r\xFAt ra b\xE0i h\u1ECDc: \u0111i\u1EC1u l\xE0m t\u1ED1t, \u0111i\u1EC1u c\u1EA7n c\u1EA3i thi\u1EC7n v\xE0 h\xE0nh \u0111\u1ED9ng s\u1EEDa \u0111\u1ED5i.",
          "\u0110\xF3ng g\xF3i to\xE0n b\u1ED9 h\u1ED3 s\u01A1 d\u1EF1 \xE1n, s\u01A1 \u0111\u1ED3 lu\u1ED3ng v\xE0 t\xE0i li\u1EC7u \u0111\xE0o t\u1EA1o v\xE0o kho tri th\u1EE9c d\xF9ng chung c\u1EE7a ph\xF2ng.",
          "Vinh danh c\xF4ng khai c\xE1c c\xE1 nh\xE2n v\xE0 nh\xF3m ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban c\xF3 \u0111\xF3ng g\xF3p n\u1ED5i b\u1EADt.",
          "Chuy\u1EC3n tr\u1EA1ng th\xE1i d\u1EF1 \xE1n sang theo d\xF5i \u0111\u1ECBnh k\u1EF3 t\u1EA1i b\u1ED9 ph\u1EADn QA/V\u1EADn h\xE0nh \u0111\u1EC3 b\u1EA3o to\xE0n k\u1EBFt qu\u1EA3 l\xE2u d\xE0i."
        ],
        deliverable: "B\xE1o c\xE1o nghi\u1EC7m thu ROI d\u1EF1 \xE1n, Bi\xEAn b\u1EA3n Retrospective v\xE0 H\u1ED3 s\u01A1 tri th\u1EE9c l\u01B0u tr\u1EEF."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng m\xF4 h\xECnh Agile/Kanban th\u1EF1c d\u1EE5ng k\u1EBFt h\u1EE3p k\u1EF7 lu\u1EADt qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n truy\u1EC1n th\u1ED1ng \u1EDF c\xE1c m\u1ED1c ph\xEA duy\u1EC7t v\xE0 ki\u1EC3m so\xE1t r\u1EE7i ro.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "\u0110\xE1nh gi\xE1 & Charter", desc: "Ti\u1EBFp nh\u1EADn nhu c\u1EA7u, ch\u1EA5m \u0111i\u1EC3m Impact/Effort v\xE0 kh\xF3a m\u1EE5c ti\xEAu b\u1EB1ng Project Charter." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "L\xE0m r\xF5 & Kanban h\xF3a", desc: "Vi\u1EBFt BRD/User Story, ph\xE2n r\xE3 t\xE1c v\u1EE5 l\xEAn Kanban v\xE0 thi\u1EBFt l\u1EADp WIP Limit h\u1EE3p l\xFD." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Tri\u1EC3n khai theo Sprint", desc: "Ch\u1EA1y Sprint 2 tu\u1EA7n, h\u1ECDp Standup th\xE1o g\u1EE1 v\u01B0\u1EDBng m\u1EAFc v\xE0 ki\u1EC3m th\u1EED UAT ch\u1EB7t ch\u1EBD." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Pilot & Hypercare", desc: "Th\xED \u0111i\u1EC3m th\u1EF1c \u0111\u1ECBa, \u0111\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 v\xE0 theo s\xE1t h\u1ED7 tr\u1EE3 14 ng\xE0y sau Go-live." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "\u0110o ROI & Retrospective", desc: "Nghi\u1EC7m thu k\u1EBFt qu\u1EA3 \u0111\u1ECBnh l\u01B0\u1EE3ng, \u0111\xFAc k\u1EBFt b\xE0i h\u1ECDc v\xE0 chu\u1EA9n h\xF3a v\xE0o v\u1EADn h\xE0nh." }
      ],
      outro: "M\u1ED7i giai \u0111o\u1EA1n \u0111\u1EC1u c\xF3 ti\xEAu ch\xED qua c\u1ED5ng (Definition of Ready / Definition of Done) r\xF5 r\xE0ng \u0111\u1EC3 gi\u1EEF ch\u1EA5t l\u01B0\u1EE3ng b\xE0n giao \u0111\u1ED3ng nh\u1EA5t."
    },
    metrics: {
      intro: "N\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n CSKH \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng th\xF4ng qua t\u1ED1c \u0111\u1ED9 b\xE0n giao, \u0111\u1ED9 tin c\u1EADy ti\u1EBFn \u0111\u1ED9 v\xE0 gi\xE1 tr\u1ECB c\u1EA3i ti\u1EBFn th\u1EF1c t\u1EBF.",
      table: [
        { category: "T\u1EF7 l\u1EC7 \u0110\xFAng h\u1EA1n D\u1EF1 \xE1n", indicators: "\u2265 95% d\u1EF1 \xE1n ho\xE0n th\xE0nh \u0111\xFAng cam k\u1EBFt Project Charter (15+ d\u1EF1 \xE1n li\xEAn ti\u1EBFp)" },
        { category: "R\xFAt ng\u1EAFn Chu k\u1EF3 Tri\u1EC3n khai", indicators: "Gi\u1EA3m 70% Lead Time t\u1EEB 60 ng\xE0y xu\u1ED1ng c\xF2n 18 ng\xE0y trung b\xECnh" },
        { category: "Hi\u1EC7u qu\u1EA3 Ki\u1EC3m so\xE1t WIP", indicators: "Gi\u1EA3m >50% l\u01B0\u1EE3ng \u0111\u1EA7u vi\u1EC7c t\u1ED3n \u0111\u1ECDng b\u1ECB ng\xE2m qu\xE1 30 ng\xE0y" },
        { category: "Ch\u1EA5t l\u01B0\u1EE3ng Nghi\u1EC7m thu UAT", indicators: "< 2% l\u1ED7i nghi\xEAm tr\u1ECDng ph\xE1t sinh sau Go-live c\u1EA7n Rollback" },
        { category: "T\u1EF7 l\u1EC7 \xC1p d\u1EE5ng Th\u1EF1c t\u1EBF", indicators: "\u2265 95% nh\xE2n s\u1EF1 tu\xE2n th\u1EE7 quy tr\xECnh/c\xF4ng c\u1EE5 m\u1EDBi sau 30 ng\xE0y" },
        { category: "C\xE2n b\u1EB1ng Ngu\u1ED3n l\u1EF1c", indicators: "100% d\u1EF1 \xE1n kh\xF4ng l\xE0m s\u1EE5t gi\u1EA3m SLA t\u1ED5ng \u0111\xE0i trong th\u1EDDi gian tri\u1EC3n khai" },
        { category: "Gi\xE1 tr\u1ECB ROI \u0110\xF3ng g\xF3p", indicators: "100% d\u1EF1 \xE1n c\xF3 b\xE1o c\xE1o \u0111\u1ECBnh l\u01B0\u1EE3ng gi\u1EDD c\xF4ng ti\u1EBFt ki\u1EC7m ho\u1EB7c m\u1EE9c t\u0103ng CSAT" }
      ],
      outro: "C\xE1c ch\u1EC9 s\u1ED1 ti\u1EBFn \u0111\u1ED9 \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt t\u1EF1 \u0111\u1ED9ng t\u1EEB Jira/Trello l\xEAn b\xE1o c\xE1o \u0111i\u1EC1u h\xE0nh h\xE0ng tu\u1EA7n g\u1EEDi Ban Gi\xE1m \u0111\u1ED1c."
    },
    pmRoles: {
      intro: "Trong vai tr\xF2 Qu\u1EA3n l\xFD D\u1EF1 \xE1n / Tr\u01B0\u1EDFng d\u1EF1 \xE1n CSKH \u0111i\u1EC1u h\xE0nh tr\u1EF1c ti\u1EBFp danh m\u1EE5c d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn, c\xE1c tr\u1ECDng tr\xE1ch bao g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh h\u01B0\u1EDBng danh m\u1EE5c", desc: "S\xE0ng l\u1ECDc s\xE1ng ki\u1EBFn v\xE0 \u01B0u ti\xEAn ngu\u1ED3n l\u1EF1c v\xE0o nh\u1EEFng d\u1EF1 \xE1n t\xE1c \u0111\u1ED9ng l\u1EDBn nh\u1EA5t t\u1EDBi kh\xE1ch h\xE0ng v\xE0 chi ph\xED." },
        { role: "L\u1EADp k\u1EBF ho\u1EA1ch", desc: "X\xE2y d\u1EF1ng Project Charter, ph\xE2n r\xE3 \u0111\u1EA7u vi\u1EC7c, l\u1ED9 tr\xECnh Sprint v\xE0 ki\u1EC3m so\xE1t WIP Limit ch\u1EB7t ch\u1EBD." },
        { role: "\u0110i\u1EC1u ph\u1ED1i th\u1EF1c thi", desc: "D\u1EABn d\u1EAFt h\u1ECDp Standup, Review, g\u1EE1 ngay c\xE1c \u0111i\u1EC3m ngh\u1EBDn ph\u1ED1i h\u1EE3p gi\u1EEFa c\xE1c b\u1ED9 ph\u1EADn." },
        { role: "K\u1EBFt n\u1ED1i li\xEAn ph\xF2ng", desc: "L\xE0 c\u1EA7u n\u1ED1i ng\xF4n ng\u1EEF nghi\u1EC7p v\u1EE5 gi\u1EEFa CSKH tuy\u1EBFn \u0111\u1EA7u v\u1EDBi Product, IT, Ph\xE1p ch\u1EBF v\xE0 BPO." },
        { role: "Qu\u1EA3n tr\u1ECB r\u1EE7i ro", desc: "C\xE2n \u0111\u1ED1i l\u1ECBch tr\u1EF1c WFM, thi\u1EBFt l\u1EADp k\u1ECBch b\u1EA3n ki\u1EC3m th\u1EED v\xE0 ph\u01B0\u01A1ng \xE1n Rollback an to\xE0n." },
        { role: "\u0110o l\u01B0\u1EDDng gi\xE1 tr\u1ECB", desc: "Theo s\xE1t k\u1EBFt qu\u1EA3 tr\u01B0\u1EDBc \u2013 sau Go-live \u0111\u1EC3 ch\u1EE9ng minh ROI v\xE0 \u0111\xFAc k\u1EBFt b\xE0i h\u1ECDc Retrospective." },
        { role: "Nh\xE2n r\u1ED9ng n\u0103ng l\u1EF1c", desc: "\u0110\xE0o t\u1EA1o t\u01B0 duy Agile/Kanban cho \u0111\u1ED9i ng\u0169 Team Lead nh\u1EB1m x\xE2y d\u1EF1ng v\u0103n h\xF3a c\u1EA3i ti\u1EBFn t\u1EF1 ch\u1EE7." }
      ]
    },
    expectedOutcomes: {
      intro: "Vi\u1EC7c chu\u1EA9n h\xF3a n\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n bi\u1EBFn ph\xF2ng CSKH th\xE0nh m\u1ED9t kh\u1ED1i v\u1EADn h\xE0nh linh ho\u1EA1t v\xE0 \u0111\u1ED5i m\u1EDBi kh\xF4ng ng\u1EEBng:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Ch\u1EA5m d\u1EE9t t\xECnh tr\u1EA1ng l\xE0m vi\u1EC7c t\u1EF1 ph\xE1t, h\xECnh th\xE0nh c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban chuy\xEAn nghi\u1EC7p." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Tri\u1EC3n khai th\xE0nh c\xF4ng >15 d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn kh\xF4ng tr\u1EC5 h\u1EA1n, gi\u1EA3m 70% th\u1EDDi gian \u0111\u01B0a gi\u1EA3i ph\xE1p v\xE0o th\u1EF1c t\u1EBF." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Key-person kh\xF4ng c\xF2n qu\xE1 t\u1EA3i nh\u1EDD t\xE1ch b\u1EA1ch gi\u1EDD d\u1EF1 \xE1n; \u0111\u1ED9i ng\u0169 qu\u1EA3n l\xFD n\xE2ng t\u1EA7m t\u01B0 duy PMO." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "C\xF4ng c\u1EE5 Jira/Trello tr\u1EF1c quan gi\xFAp m\u1ECDi c\u1EA5p nh\xECn th\u1EA5y ti\u1EBFn \u0111\u1ED9 minh b\u1EA1ch theo th\u1EDDi gian th\u1EF1c." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "C\xE1c b\u1EA5t ti\u1EC7n trong d\u1ECBch v\u1EE5 \u0111\u01B0\u1EE3c kh\u1EAFc ph\u1EE5c nhanh g\u1EA5p 3 l\u1EA7n tr\u01B0\u1EDBc \u0111\xE2y nh\u1EDD chu k\u1EF3 Sprint ng\u1EAFn." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "M\u1ED7i \u0111\u1ED3ng \u0111\u1EA7u t\u01B0 c\u1EA3i ti\u1EBFn CSKH \u0111\u1EC1u mang l\u1EA1i k\u1EBFt qu\u1EA3 \u0111o l\u01B0\u1EDDng r\xF5 r\xE0ng v\u1EC1 ti\u1EBFt ki\u1EC7m chi ph\xED v\xE0 gi\u1EEF ch\xE2n kh\xE1ch h\xE0ng." }
      ],
      outro: "M\xF4 h\xECnh qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n CSKH ti\u1EBFp t\u1EE5c \u0111\u01B0\u1EE3c chu\u1EA9n h\xF3a th\xE0nh quy tr\xECnh n\u1EC1n t\u1EA3ng \xE1p d\u1EE5ng cho to\xE0n b\u1ED9 c\xE1c s\xE1ng ki\u1EBFn \u0111\u1ED5i m\u1EDBi h\xE0ng n\u0103m."
    },
    philosophy: {
      paragraphs: [
        "M\u1ED9t \xFD t\u01B0\u1EDFng c\u1EA3i ti\u1EBFn tuy\u1EC7t v\u1EDDi n\u1EBFu kh\xF4ng c\xF3 k\u1EF7 lu\u1EADt qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n s\u1EBD m\xE3i ch\u1EC9 n\u1EB1m tr\xEAn trang gi\u1EA5y ho\u1EB7c ch\xECm ngh\u1EC9m d\u01B0\u1EDBi \xE1p l\u1EF1c v\u1EADn h\xE0nh h\xE0ng ng\xE0y.",
        "Trong d\u1ECBch v\u1EE5 kh\xE1ch h\xE0ng, t\u1ED1c \u0111\u1ED9 \u0111\u01B0a gi\u1EA3i ph\xE1p ra ph\u1EE5c v\u1EE5 th\u1EF1c \u0111\u1ECBa quy\u1EBFt \u0111\u1ECBnh l\u1EE3i th\u1EBF c\u1EA1nh tranh. \xC1p d\u1EE5ng Agile/Kanban kh\xF4ng ph\u1EA3i \u0111\u1EC3 l\xE0m ph\u1EE9c t\u1EA1p h\xF3a c\xF4ng vi\u1EC7c, m\xE0 \u0111\u1EC3 c\u1EAFt b\u1ECF s\u1EF1 ch\u1EDD \u0111\u1EE3i, gi\u1EDBi h\u1EA1n s\u1EF1 d\xE0n tr\u1EA3i v\xE0 t\u1EADp trung \u0111\u01B0a t\u1EEBng c\u1EA3i ti\u1EBFn v\u1EC1 \u0111\xEDch tr\u1ECDn v\u1EB9n.",
        "D\u1EF1 \xE1n ch\u1EC9 th\u1EF1c s\u1EF1 k\u1EBFt th\xFAc khi nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u thao t\xE1c nh\u1EB9 nh\xE0ng h\u01A1n v\xE0 kh\xE1ch h\xE0ng c\u1EA3m nh\u1EADn \u0111\u01B0\u1EE3c s\u1EF1 thu\u1EADn ti\u1EC7n r\xF5 r\u1EC7t."
      ],
      coreMessage: "\u0110i\u1EC1u h\xE0nh khoa h\u1ECDc, ti\u1EBFn \u0111\u1ED9 chu\u1EA9n x\xE1c, t\u1ED1i \u01B0u gi\xE1 tr\u1ECB v\u1EADn h\xE0nh."
    }
  },
  p2_1: {
    subtitleEn: "Visual SOP Standardization & Service Excellence Framework",
    tagline: "Chu\u1EA9n h\xF3a 100% nghi\u1EC7p v\u1EE5 \u2013 Tr\u1EF1c quan h\xF3a lu\u1ED3ng x\u1EED l\xFD \u2013 Tra c\u1EE9u 5 gi\xE2y \u2013 \u0110\u1ED3ng nh\u1EA5t ch\u1EA5t l\u01B0\u1EE3ng \u0111a k\xEAnh.",
    overview: [
      "Chu\u1EA9n h\xF3a quy tr\xECnh v\xE0 ti\xEAu chu\u1EA9n v\u1EADn h\xE0nh CSKH l\xE0 d\u1EF1 \xE1n n\u1EC1n t\u1EA3ng nh\u1EB1m h\u1EC7 th\u1ED1ng h\xF3a to\xE0n b\u1ED9 tri th\u1EE9c nghi\u1EC7p v\u1EE5 \u0111ang ph\xE2n t\xE1n th\xE0nh th\u01B0 vi\u1EC7n Visual SOP tr\u1EF1c quan, kh\xE9p k\xEDn v\xE0 d\u1EC5 tra c\u1EE9u t\u1EE9c th\xEC trong l\xFAc nh\xE2n vi\xEAn \u0111ang h\u1ED7 tr\u1EE3 kh\xE1ch h\xE0ng.",
      "Kh\xE1c v\u1EDBi c\xE1c t\u1EADp t\xE0i li\u1EC7u Word d\xE0i h\xE0ng tr\u0103m trang \xEDt ng\u01B0\u1EDDi \u0111\u1ECDc, d\u1EF1 \xE1n t\xE1i thi\u1EBFt k\u1EBF quy tr\xECnh theo t\u01B0 duy s\u01A1 \u0111\u1ED3 lu\u1ED3ng quy\u1EBFt \u0111\u1ECBnh (Decision Tree), ma tr\u1EADn leo thang 3 tuy\u1EBFn v\xE0 cam k\u1EBFt OLA li\xEAn ph\xF2ng ban, gi\xFAp m\u1ECDi chuy\xEAn vi\xEAn m\u1EDBi hay c\u0169 \u0111\u1EC1u x\u1EED l\xFD \u0111\xFAng chu\u1EA9n ngay l\u1EA7n \u0111\u1EA7u.",
      "V\u1EDBi vai tr\xF2 Chuy\xEAn gia Chu\u1EA9n h\xF3a Quy tr\xECnh V\u1EADn h\xE0nh, tr\u1ECDng t\xE2m l\xE0 lo\u1EA1i b\u1ECF thao t\xE1c th\u1EEBa, s\u1ED1 h\xF3a to\xE0n b\u1ED9 kho quy tr\xECnh l\xEAn Confluence/Notion v\u1EDBi kh\u1EA3 n\u0103ng t\xECm ki\u1EBFm trong 5 gi\xE2y v\xE0 r\xFAt ng\u1EAFn th\u1EDDi gian \u0111\xE0o t\u1EA1o h\u1ED9i nh\u1EADp nh\xE2n s\u1EF1 m\u1EDBi t\u1EEB 4 tu\u1EA7n xu\u1ED1ng c\xF2n 10 ng\xE0y."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi chu\u1EA9n h\xF3a th\u01B0 vi\u1EC7n Visual SOP t\u1EADp trung, c\xF4ng t\xE1c v\u1EADn h\xE0nh nghi\u1EC7p v\u1EE5 t\u1EA1i c\xE1c tuy\u1EBFn h\u1ED7 tr\u1EE3 th\u01B0\u1EDDng g\u1EB7p 7 v\u1EA5n \u0111\u1EC1 nghi\xEAm tr\u1ECDng:",
      challenges: [
        "Quy tr\xECnh x\u1EED l\xFD l\u01B0u tr\u1EEF r\u1EA3i r\xE1c tr\xEAn email, file Word, nh\xF3m chat n\u1ED9i b\u1ED9 khi\u1EBFn nh\xE2n vi\xEAn kh\xF4ng bi\u1EBFt \u0111\xE2u l\xE0 phi\xEAn b\u1EA3n m\u1EDBi nh\u1EA5t.",
        "M\u1ED7i ca tr\u1EF1c v\xE0 m\u1ED7i tr\u01B0\u1EDFng nh\xF3m h\u01B0\u1EDBng d\u1EABn c\xE1ch x\u1EED l\xFD kh\xE1c nhau, d\u1EABn \u0111\u1EBFn kh\xE1ch h\xE0ng g\u1ECDi 2 l\u1EA7n nh\u1EADn 2 c\xE2u tr\u1EA3 l\u1EDDi tr\xE1i ng\u01B0\u1EE3c.",
        "Th\u1EDDi gian \u0111\xE0o t\u1EA1o h\u1ED9i nh\u1EADp (Onboarding) k\xE9o d\xE0i t\u1EDBi 4 tu\u1EA7n v\xEC nh\xE2n s\u1EF1 m\u1EDBi ph\u1EA3i h\u1ECDc thu\u1ED9c l\xF2ng qu\xE1 nhi\u1EC1u v\u0103n b\u1EA3n d\xE0y \u0111\u1EB7c.",
        "Chuy\xEAn vi\xEAn m\u1EA5t 2\u20133 ph\xFAt h\u1ECFi \u0111\u1ED3ng nghi\u1EC7p ho\u1EB7c t\xECm t\xE0i li\u1EC7u ngay trong l\xFAc \u0111ang gi\u1EEF m\xE1y kh\xE1ch h\xE0ng, l\xE0m t\u0103ng m\u1EA1nh AHT.",
        "Thi\u1EBFu ma tr\u1EADn chuy\u1EC3n c\u1EA5p (Escalation) v\xE0 cam k\u1EBFt th\u1EDDi gian OLA khi\u1EBFn c\xE1c ca kh\xF3 b\u1ECB \u0111\xF9n \u0111\u1EA9y qua l\u1EA1i gi\u1EEFa CSKH v\xE0 c\xE1c ph\xF2ng ban.",
        "T\u1EF7 l\u1EC7 l\u1ED7i nghi\u1EC7p v\u1EE5 cao \u1EDF c\xE1c ch\xEDnh s\xE1ch ho\xE0n ti\u1EC1n, x\xE1c minh b\u1EA3o m\u1EADt v\xE0 \u0111i\u1EC1u ch\u1EC9nh d\u1EEF li\u1EC7u t\xE0i kho\u1EA3n.",
        "Khi s\u1EA3n ph\u1EA9m ho\u1EB7c ch\xEDnh s\xE1ch thay \u0111\u1ED5i, quy tr\xECnh c\u0169 kh\xF4ng \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt k\u1ECBp th\u1EDDi g\xE2y r\u1EE7i ro tu\xE2n th\u1EE7 tr\xEAn di\u1EC7n r\u1ED9ng."
      ],
      challengeTitles: [
        "T\xE0i li\u1EC7u ph\xE2n m\u1EA3nh",
        "X\u1EED l\xFD thi\u1EBFu \u0111\u1ED3ng nh\u1EA5t",
        "Onboarding k\xE9o d\xE0i",
        "Tra c\u1EE9u ch\u1EADm ch\u1EA1p",
        "\u0110\xF9n \u0111\u1EA9y chuy\u1EC3n c\u1EA5p",
        "Sai s\xF3t nghi\u1EC7p v\u1EE5",
        "C\u1EADp nh\u1EADt ch\u1EADm tr\u1EC5"
      ],
      conclusion: 'C\u1EA7n x\xE2y d\u1EF1ng m\u1ED9t h\u1EC7 sinh th\xE1i quy tr\xECnh "S\u1ED1ng" \u2014 tr\u1EF1c quan b\u1EB1ng s\u01A1 \u0111\u1ED3 lu\u1ED3ng, chu\u1EA9n h\xF3a ma tr\u1EADn SLA/OLA v\xE0 t\xEDch h\u1EE3p t\xECm ki\u1EBFm t\u1EE9c th\xEC ngay tr\xEAn kh\xF4ng gian l\xE0m vi\u1EC7c c\u1EE7a Agent.'
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu chu\u1EA9n h\xF3a to\xE0n di\u1EC7n",
        items: [
          "H\u1EC7 th\u1ED1ng h\xF3a v\xE0 v\u0103n b\u1EA3n h\xF3a 100% nh\xF3m nghi\u1EC7p v\u1EE5 t\u1EEB ti\u1EBFp nh\u1EADn c\u01A1 b\u1EA3n \u0111\u1EBFn x\u1EED l\xFD s\u1EF1 c\u1ED1 ph\u1EE9c t\u1EA1p.",
          "Chu\u1EA9n h\xF3a to\xE0n b\u1ED9 bi\u1EC3u m\u1EABu giao ti\u1EBFp, quy chu\u1EA9n x\xE1c minh danh t\xEDnh (KYC/Verification) v\xE0 b\u1EA3o m\u1EADt d\u1EEF li\u1EC7u.",
          "X\xE2y d\u1EF1ng Ma tr\u1EADn Escalation 3 tuy\u1EBFn k\xE8m cam k\u1EBFt OLA r\xF5 r\xE0ng v\u1EDBi V\u1EADn h\xE0nh, T\xE0i ch\xEDnh v\xE0 C\xF4ng ngh\u1EC7."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1c \u0111\u1ED9 & d\u1EC5 s\u1EED d\u1EE5ng",
        items: [
          "Thi\u1EBFt k\u1EBF Visual SOP d\u01B0\u1EDBi d\u1EA1ng s\u01A1 \u0111\u1ED3 lu\u1ED3ng v\xE0 checklist gi\xFAp nh\xE2n vi\xEAn tra c\u1EE9u \u0111\xFAng k\u1ECBch b\u1EA3n trong v\xF2ng \u2264 5 gi\xE2y.",
          "Lo\u1EA1i b\u1ECF t\u1ED1i thi\u1EC3u 25% b\u01B0\u1EDBc thao t\xE1c th\u1EE7 c\xF4ng th\u1EEBa trong quy tr\xECnh x\u1EED l\xFD ticket hi\u1EC7n h\u1EEFu.",
          "R\xFAt ng\u1EAFn th\u1EDDi gian Onboarding nh\xE2n s\u1EF1 m\u1EDBi t\u1EEB 4 tu\u1EA7n xu\u1ED1ng c\xF2n 10 ng\xE0y, ti\u1EBFt ki\u1EC7m 65% chi ph\xED \u0111\xE0o t\u1EA1o."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ki\u1EC3m so\xE1t & c\u1EADp nh\u1EADt",
        items: [
          "Gi\u1EA3m t\u1EF7 l\u1EC7 l\u1ED7i nghi\u1EC7p v\u1EE5 nghi\xEAm tr\u1ECDng xu\u1ED1ng d\u01B0\u1EDBi 1% th\xF4ng qua checklist b\u1EAFt bu\u1ED9c v\xE0 ki\u1EC3m tra QA.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i t\xE0i li\u1EC7u: 100% ch\xEDnh s\xE1ch m\u1EDBi \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt tr\xEAn Visual SOP tr\u01B0\u1EDBc gi\u1EDD Go-live.",
          "H\xECnh th\xE0nh v\u0103n h\xF3a tu\xE2n th\u1EE7 v\xE0 \u0111\u1EC1 xu\u1EA5t tinh g\u1ECDn quy tr\xECnh t\u1EEB ch\xEDnh nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ki\u1EC3m k\xEA nghi\u1EC7p v\u1EE5 & ph\xE2n t\xEDch \u0111i\u1EC3m ngh\u1EBDn lu\u1ED3ng (Process Mapping)",
        intro: "R\xE0 so\xE1t to\xE0n b\u1ED9 danh m\u1EE5c y\xEAu c\u1EA7u kh\xE1ch h\xE0ng v\xE0 b\xF3c t\xE1ch c\xE1c b\u01B0\u1EDBc x\u1EED l\xFD th\u1EF1c t\u1EBF t\u1EA1i hi\u1EC7n tr\u01B0\u1EDDng.",
        tasks: [
          "Th\u1ED1ng k\xEA 100% lo\u1EA1i y\xEAu c\u1EA7u/khi\u1EBFu n\u1EA1i ph\xE1t sinh tr\xEAn Hotline, Chat, Email v\xE0 M\u1EA1ng x\xE3 h\u1ED9i theo nguy\xEAn l\xFD Pareto 80/20.",
          "Ng\u1ED3i k\xE8m (Side-by-side) v\u1EDBi nh\xE2n vi\xEAn v\xE0 ki\u1EC3m tra m\u1EABu ticket \u0111\u1EC3 ghi nh\u1EADn c\xE1ch l\xE0m th\u1EF1c t\u1EBF kh\xE1c v\u1EDBi v\u0103n b\u1EA3n c\u0169.",
          "X\xE1c \u0111\u1ECBnh c\xE1c b\u01B0\u1EDBc ph\xEA duy\u1EC7t r\u01B0\u1EDDm r\xE0, \u0111i\u1EC3m ch\u1EDD li\xEAn ph\xF2ng ban v\xE0 nguy\xEAn nh\xE2n g\xE2y l\u1ED7i l\u1EB7p l\u1EA1i.",
          "Chu\u1EA9n h\xF3a b\u1ED9 m\xE3 ph\xE2n lo\u1EA1i l\xFD do li\xEAn h\u1EC7 (Disposition/Tagging Tree) l\xE0m x\u01B0\u01A1ng s\u1ED1ng cho th\u01B0 vi\u1EC7n quy tr\xECnh.",
          "X\u1EBFp h\u1EA1ng \u01B0u ti\xEAn chu\u1EA9n h\xF3a theo t\u1EA7n su\u1EA5t xu\u1EA5t hi\u1EC7n v\xE0 m\u1EE9c \u0111\u1ED9 r\u1EE7i ro t\xE0i ch\xEDnh/ph\xE1p l\xFD."
        ],
        deliverable: "Danh m\u1EE5c ph\xE2n lo\u1EA1i 100% nghi\u1EC7p v\u1EE5 v\xE0 B\xE1o c\xE1o \u0111i\u1EC3m ngh\u1EBDn quy tr\xECnh hi\u1EC7n tr\u1EA1ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "T\xE1i thi\u1EBFt k\u1EBF quy tr\xECnh tinh g\u1ECDn theo chu\u1EA9n Visual SOP",
        intro: "Chuy\u1EC3n h\xF3a c\xE1c nghi\u1EC7p v\u1EE5 ph\u1EE9c t\u1EA1p th\xE0nh s\u01A1 \u0111\u1ED3 lu\u1ED3ng r\xF5 r\xE0ng, d\u1EC5 hi\u1EC3u ngay t\u1EEB c\xE1i nh\xECn \u0111\u1EA7u ti\xEAn.",
        tasks: [
          "V\u1EBD l\u01B0u \u0111\u1ED3 Swimlane ph\xE2n \u0111\u1ECBnh r\xF5 b\u01B0\u1EDBc n\xE0o do Bot/Self-service, Tuy\u1EBFn 1, Tuy\u1EBFn 2 hay Ph\xF2ng ban chuy\xEAn m\xF4n th\u1EF1c hi\u1EC7n.",
          "\xC1p d\u1EE5ng quy chu\u1EA9n 1 trang cho m\u1ED7i SOP: \u0110i\u1EC1u ki\u1EC7n \xE1p d\u1EE5ng \u2192 C\xE1c b\u01B0\u1EDBc thao t\xE1c \u2192 Ngo\u1EA1i l\u1EC7 \u2192 SLA & C\xE1ch ghi ch\xFA CRM.",
          "Tinh gi\u1EA3n c\xE1c kh\xE2u xin duy\u1EC7t th\u1EE7 c\xF4ng b\u1EB1ng c\xE1ch trao quy\u1EC1n h\u1EA1n m\u1EE9c x\u1EED l\xFD t\u1EE9c th\xEC cho tuy\u1EBFn \u0111\u1EA7u.",
          "B\u1ED5 sung h\xECnh \u1EA3nh minh h\u1ECDa m\xE0n h\xECnh h\u1EC7 th\u1ED1ng (Screenshot) v\xE0 c\u1EA3nh b\xE1o \u0111\u1ECF t\u1EA1i c\xE1c b\u01B0\u1EDBc d\u1EC5 sai s\xF3t.",
          "Th\u1EA9m \u0111\u1ECBnh ch\xE9o t\u1EEBng b\u1EA3n d\u1EF1 th\u1EA3o v\u1EDBi QA, Ph\xE1p ch\u1EBF v\xE0 Qu\u1EA3n l\xFD nghi\u1EC7p v\u1EE5 tr\u01B0\u1EDBc khi ban h\xE0nh."
        ],
        note: 'M\u1ECDi quy tr\xECnh \u0111\u1EC1u \xE1p d\u1EE5ng nguy\xEAn t\u1EAFc "3-Click Rule": nh\xE2n vi\xEAn kh\xF4ng c\u1EA7n b\u1EA5m qu\xE1 3 l\u1EA7n \u0111\u1EC3 t\xECm th\u1EA5y h\u01B0\u1EDBng d\u1EABn \u0111\xFAng.',
        deliverable: "B\u1ED9 t\xE0i li\u1EC7u Visual SOP ho\xE0n ch\u1EC9nh k\xE8m s\u01A1 \u0111\u1ED3 Swimlane cho to\xE0n b\u1ED9 nghi\u1EC7p v\u1EE5 CSKH."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Thi\u1EBFt l\u1EADp Ma tr\u1EADn Escalation 3 tuy\u1EBFn & cam k\u1EBFt OLA",
        intro: "Ch\u1EA5m d\u1EE9t t\xECnh tr\u1EA1ng ticket b\u1ECB treo ho\u1EB7c chuy\u1EC3n sai n\u01A1i b\u1EB1ng lu\u1EADt ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban r\xF5 r\xE0ng.",
        tasks: [
          "Ph\xE2n t\u1EA7ng r\xF5 ph\u1EA1m vi th\u1EA9m quy\u1EC1n gi\u1EEFa Tuy\u1EBFn 1 (Ti\u1EBFp nh\u1EADn & gi\u1EA3i quy\u1EBFt ngay), Tuy\u1EBFn 2 (Chuy\xEAn s\xE2u) v\xE0 Tuy\u1EBFn 3 (K\u1EF9 thu\u1EADt/Chuy\xEAn m\xF4n).",
          "K\xFD k\u1EBFt cam k\u1EBFt th\u1EDDi gian x\u1EED l\xFD n\u1ED9i b\u1ED9 (OLA) v\u1EDBi IT, K\u1EBF to\xE1n, S\u1EA3n ph\u1EA9m, Giao nh\u1EADn theo t\u1EEBng m\u1EE9c \u0111\u1ED9 kh\u1EA9n c\u1EA5p P1\u2013P4.",
          "Chu\u1EA9n h\xF3a m\u1EABu th\xF4ng tin b\u1EAFt bu\u1ED9c ph\u1EA3i cung c\u1EA5p khi chuy\u1EC3n c\u1EA5p (Handover Checklist) \u0111\u1EC3 tuy\u1EBFn sau x\u1EED l\xFD \u0111\u01B0\u1EE3c ngay.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF t\u1EF1 \u0111\u1ED9ng nh\u1EAFc h\u1EA1n v\xE0 c\u1EA3nh b\xE1o v\u01B0\u1EE3t c\u1EA5p cho Tr\u01B0\u1EDFng ph\xF2ng khi ticket s\u1EAFp qu\xE1 SLA.",
          "X\xE2y d\u1EF1ng quy tr\xECnh tr\u1EA3 l\u1EDDi l\u1EA1i cho kh\xE1ch h\xE0ng sau khi tuy\u1EBFn sau ho\xE0n t\u1EA5t x\u1EED l\xFD."
        ],
        deliverable: "Ma tr\u1EADn Escalation 3 tuy\u1EBFn v\xE0 V\u0103n b\u1EA3n cam k\u1EBFt OLA li\xEAn ph\xF2ng ban \u0111\xE3 k\xFD duy\u1EC7t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Chu\u1EA9n h\xF3a th\u01B0 vi\u1EC7n k\u1ECBch b\u1EA3n giao ti\u1EBFp & ti\xEAu chu\u1EA9n x\xE1c minh",
        intro: "B\u1EA3o \u0111\u1EA3m gi\u1ECDng \u0111i\u1EC7u th\u01B0\u01A1ng hi\u1EC7u \u0111\u1ED3ng nh\u1EA5t v\xE0 an to\xE0n tuy\u1EC7t \u0111\u1ED1i v\u1EC1 b\u1EA3o m\u1EADt th\xF4ng tin kh\xE1ch h\xE0ng.",
        tasks: [
          "Bi\xEAn so\u1EA1n th\u01B0 vi\u1EC7n m\u1EABu c\xE2u tr\u1EA3 l\u1EDDi chu\u1EA9n (Canned Responses) cho Hotline, Livechat v\xE0 Email theo t\u1EEBng b\u1ED1i c\u1EA3nh c\u1EA3m x\xFAc.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh x\xE1c minh danh t\xEDnh kh\xE1ch h\xE0ng (KYC) b\u1EAFt bu\u1ED9c tr\u01B0\u1EDBc khi cung c\u1EA5p th\xF4ng tin ho\u1EB7c thay \u0111\u1ED5i d\u1EEF li\u1EC7u.",
          "Ban h\xE0nh b\u1ED9 ti\xEAu chu\u1EA9n \u0111\u1EA1o \u0111\u1EE9c b\u1EA3o m\u1EADt d\u1EEF li\u1EC7u (Data Privacy & Anti-fraud) cho nh\xE2n vi\xEAn v\xE0 BPO.",
          "X\xE2y d\u1EF1ng k\u1ECBch b\u1EA3n h\u1EA1 nhi\u1EC7t kh\xE1ch h\xE0ng b\u1EE9c x\xFAc v\xE0 quy tr\xECnh xin l\u1ED7i \u2013 \u0111\u1EC1n b\xF9 thi\u1EC7n ch\xED.",
          "G\u1EAFn m\xE3 k\u1ECBch b\u1EA3n tr\u1EF1c ti\u1EBFp v\xE0o c\xE1c n\xFAt tr\u1EA3 l\u1EDDi nhanh tr\xEAn giao di\u1EC7n CRM/Livechat."
        ],
        deliverable: "Th\u01B0 vi\u1EC7n K\u1ECBch b\u1EA3n Giao ti\u1EBFp \u0110a k\xEAnh v\xE0 Quy chu\u1EA9n X\xE1c minh B\u1EA3o m\u1EADt Kh\xE1ch h\xE0ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "S\u1ED1 h\xF3a Knowledge Base t\xECm ki\u1EBFm th\xF4ng minh 5 gi\xE2y",
        intro: "\u0110\u01B0a to\xE0n b\u1ED9 b\u1ED9 quy tr\xECnh l\xEAn n\u1EC1n t\u1EA3ng tri th\u1EE9c s\u1ED1 t\u1EADp trung thay th\u1EBF cho v\u0103n b\u1EA3n t\u0129nh.",
        tasks: [
          "Tri\u1EC3n khai n\u1EC1n t\u1EA3ng Knowledge Base tr\xEAn Confluence/Notion c\u1EA5u tr\xFAc theo c\xE2y th\u01B0 m\u1EE5c h\xE0nh tr\xECnh kh\xE1ch h\xE0ng.",
          "T\u1ED1i \u01B0u t\u1EEB kh\xF3a t\xECm ki\u1EBFm, th\u1EBB tag \u0111\u1ED3ng ngh\u0129a v\xE0 ng\xF4n ng\u1EEF \u0111\u1EDDi th\u01B0\u1EDDng \u0111\u1EC3 g\xF5 b\u1EA5t k\u1EF3 t\u1EEB kh\xF3a n\xE0o c\u0169ng ra \u0111\xFAng SOP.",
          'Thi\u1EBFt l\u1EADp thanh th\xF4ng b\xE1o "Tin n\xF3ng v\u1EADn h\xE0nh" \u1EDF \u0111\u1EA7u trang cho c\xE1c thay \u0111\u1ED5i ch\xEDnh s\xE1ch trong ng\xE0y.',
          'T\xEDch h\u1EE3p n\xFAt ph\u1EA3n h\u1ED3i "B\xE0i vi\u1EBFt n\xE0y c\xF3 h\u1EEFu \xEDch / C\u1EA7n c\u1EADp nh\u1EADt" ngay d\u01B0\u1EDBi m\u1ED7i quy tr\xECnh.',
          "Ph\xE2n quy\u1EC1n \u0111\u1ECDc/s\u1EEDa ch\u1EB7t ch\u1EBD v\xE0 l\u01B0u l\u1ECBch s\u1EED phi\xEAn b\u1EA3n (Version Control) cho t\u1EEBng t\xE0i li\u1EC7u."
        ],
        deliverable: "C\u1ED5ng Tri th\u1EE9c S\u1ED1 Knowledge Base v\u1EADn h\xE0nh tr\u1EF1c tuy\u1EBFn v\u1EDBi t\u1ED1c \u0111\u1ED9 tra c\u1EE9u \u2264 5 gi\xE2y."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "\u0110\xE0o t\u1EA1o chuy\u1EC3n giao, s\xE1t h\u1EA1ch & \xE1p d\u1EE5ng th\u1EF1c \u0111\u1ECBa",
        intro: "\u0110\u1EA3m b\u1EA3o 100% nh\xE2n s\u1EF1 tuy\u1EBFn \u0111\u1EA7u hi\u1EC3u \u0111\xFAng v\xE0 th\u1EF1c h\xE0nh nhu\u1EA7n nhuy\u1EC5n chu\u1EA9n m\u1EDBi.",
        tasks: [
          "T\u1ED5 ch\u1EE9c \u0111\xE0o t\u1EA1o ph\xE2n nh\xF3m theo ph\u01B0\u01A1ng ph\xE1p th\u1EF1c h\xE0nh tr\xEAn c\xF4ng c\u1EE5 Knowledge Base thay v\xEC h\u1ECDc thu\u1ED9c l\xF2ng.",
          "Thi\u1EBFt k\u1EBF b\u1ED9 b\xE0i ki\u1EC3m tra t\xECnh hu\u1ED1ng m\u1EDF (Open-book Test) ki\u1EC3m tra t\u1ED1c \u0111\u1ED9 tra c\u1EE9u v\xE0 \u0111\u1ED9 ch\xEDnh x\xE1c \xE1p d\u1EE5ng.",
          "C\u1EA5p ch\u1EE9ng nh\u1EADn \u0111\u1EA1t chu\u1EA9n quy tr\xECnh cho 100% nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 v\xE0 \u0111\u1ED1i t\xE1c BPO.",
          "Tri\u1EC3n khai tu\u1EA7n l\u1EC5 \u0111\u1ED3ng h\xE0nh ki\u1EC3m tra ticket th\u1EF1c t\u1EBF h\xE0ng ng\xE0y \u0111\u1EC3 s\u1EEDa l\u1ED7i ngay t\u1EA1i ch\u1ED7.",
          "C\u1EADp nh\u1EADt b\u1ED9 gi\xE1o tr\xECnh Onboarding m\u1EDBi r\xFAt g\u1ECDn ch\u1EC9 c\xF2n 10 ng\xE0y d\u1EF1a tr\xEAn Visual SOP."
        ],
        deliverable: "H\u1ED3 s\u01A1 \u0111\xE0o t\u1EA1o s\xE1t h\u1EA1ch 100% nh\xE2n s\u1EF1 v\xE0 Gi\xE1o tr\xECnh Onboarding chu\u1EA9n h\xF3a 10 ng\xE0y."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF ki\u1EC3m so\xE1t tu\xE2n th\u1EE7 & b\u1EA3o tr\xEC SOP s\u1ED1ng",
        intro: "Duy tr\xEC \u0111\u1ED9 ch\xEDnh x\xE1c c\u1EE7a kho quy tr\xECnh theo nh\u1ECBp thay \u0111\u1ED5i s\u1EA3n ph\u1EA9m v\xE0 ch\xEDnh s\xE1ch kinh doanh.",
        tasks: [
          "T\xEDch h\u1EE3p ti\xEAu ch\xED tu\xE2n th\u1EE7 Visual SOP v\xE0 x\xE1c minh b\u1EA3o m\u1EADt v\xE0o b\u1EA3ng \u0111i\u1EC3m ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng QA h\xE0ng tu\u1EA7n.",
          "Ch\u1EC9 \u0111\u1ECBnh Ch\u1EE7 s\u1EDF h\u1EEFu quy tr\xECnh (Process Owner) ch\u1ECBu tr\xE1ch nhi\u1EC7m r\xE0 so\xE1t \u0111\u1ECBnh k\u1EF3 t\u1EEBng nh\xF3m t\xE0i li\u1EC7u m\u1ED7i qu\xFD.",
          "Thi\u1EBFt l\u1EADp quy t\u1EAFc ki\u1EC3m tra t\xE1c \u0111\u1ED9ng CSKH b\u1EAFt bu\u1ED9c m\u1ECDi ph\xF2ng ban ph\u1EA3i g\u1EEDi th\xF4ng tin tr\u01B0\u1EDBc 48 gi\u1EDD khi \u0111\u1ED5i ch\xEDnh s\xE1ch.",
          "T\u1ED5 ch\u1EE9c t\u1ED5ng h\u1EE3p l\u1ED7i quy tr\xECnh h\xE0ng th\xE1ng \u0111\u1EC3 c\u1EA3i ti\u1EBFn nh\u1EEFng b\u01B0\u1EDBc h\u01B0\u1EDBng d\u1EABn d\u1EC5 g\xE2y hi\u1EC3u nh\u1EA7m.",
          "L\u01B0u tr\u1EEF c\xE1c quy tr\xECnh h\u1EBFt hi\u1EC7u l\u1EF1c v\xE0o m\u1EE5c Archive \u0111\u1EC3 kh\xF4ng g\xE2y nhi\u1EC5u k\u1EBFt qu\u1EA3 t\xECm ki\u1EBFm."
        ],
        deliverable: "Quy tr\xECnh Qu\u1EA3n tr\u1ECB V\xF2ng \u0111\u1EDDi T\xE0i li\u1EC7u SOP v\xE0 C\u01A1 ch\u1EBF Audit tu\xE2n th\u1EE7 \u0111\u1ECBnh k\u1EF3."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng chu tr\xECnh Lean Process Redesign k\u1EBFt h\u1EE3p qu\u1EA3n tr\u1ECB tri th\u1EE9c s\u1ED1 nh\u1EB1m bi\u1EBFn quy tr\xECnh th\xE0nh c\xF4ng c\u1EE5 h\u1ED7 tr\u1EE3 ch\u1EE9 kh\xF4ng ph\u1EA3i g\xE1nh n\u1EB7ng h\xE0nh ch\xEDnh.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ki\u1EC3m k\xEA & Ph\xE2n t\xEDch", desc: "Th\u1ED1ng k\xEA 100% lu\u1ED3ng nghi\u1EC7p v\u1EE5 th\u1EF1c t\u1EBF v\xE0 x\xE1c \u0111\u1ECBnh c\xE1c b\u01B0\u1EDBc th\u1EEBa g\xE2y tr\u1EC5." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF Visual SOP", desc: "Chu\u1EA9n h\xF3a s\u01A1 \u0111\u1ED3 lu\u1ED3ng, k\u1ECBch b\u1EA3n m\u1EABu v\xE0 ma tr\u1EADn Escalation/OLA li\xEAn ph\xF2ng ban." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "S\u1ED1 h\xF3a Knowledge Base", desc: "\u0110\u01B0a t\xE0i li\u1EC7u l\xEAn Confluence/Notion, t\u1ED1i \u01B0u t\u1EEB kh\xF3a t\xECm ki\u1EBFm trong 5 gi\xE2y." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "\u0110\xE0o t\u1EA1o & S\xE1t h\u1EA1ch", desc: "Hu\u1EA5n luy\u1EC7n th\u1EF1c h\xE0nh tr\xEAn kho tri th\u1EE9c v\xE0 c\u1EA5p chu\u1EA9n cho 100% nh\xE2n s\u1EF1." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Audit & B\u1EA3o tr\xEC", desc: "Ki\u1EC3m tra tu\xE2n th\u1EE7 qua QA v\xE0 c\u1EADp nh\u1EADt li\xEAn t\u1EE5c theo thay \u0111\u1ED5i s\u1EA3n ph\u1EA9m." }
      ],
      outro: "M\u1ECDi quy tr\xECnh tr\u01B0\u1EDBc khi ban h\xE0nh ch\xEDnh th\u1EE9c \u0111\u1EC1u \u0111\u01B0\u1EE3c 2 nh\xE2n s\u1EF1 tuy\u1EBFn \u0111\u1EA7u \u0111\u1ECDc th\u1EED v\xE0 thao t\xE1c m\u1EABu \u0111\u1EC3 ki\u1EC3m ch\u1EE9ng t\xEDnh d\u1EC5 hi\u1EC3u."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 chu\u1EA9n h\xF3a quy tr\xECnh \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng th\xF4ng qua \u0111\u1ED9 ph\u1EE7 v\u0103n b\u1EA3n h\xF3a, t\u1ED1c \u0111\u1ED9 \u0111\xE0o t\u1EA1o, ch\u1EA5t l\u01B0\u1EE3ng tu\xE2n th\u1EE7 v\xE0 s\u1EF1 s\u1EE5t gi\u1EA3m l\u1ED7i.",
      table: [
        { category: "\u0110\u1ED9 ph\u1EE7 V\u0103n b\u1EA3n h\xF3a", indicators: "100% nghi\u1EC7p v\u1EE5 CSKH \u0111\u01B0\u1EE3c chu\u1EA9n h\xF3a th\xE0nh Visual SOP" },
        { category: "T\u1ED1c \u0111\u1ED9 Tra c\u1EE9u Tri th\u1EE9c", indicators: "\u2264 5 gi\xE2y t\xECm th\u1EA5y \u0111\xFAng k\u1ECBch b\u1EA3n x\u1EED l\xFD tr\xEAn Knowledge Base" },
        { category: "R\xFAt ng\u1EAFn Onboarding", indicators: "T\u1EEB 4 tu\u1EA7n xu\u1ED1ng c\xF2n 10 ng\xE0y (gi\u1EA3m 65% chi ph\xED \u0111\xE0o t\u1EA1o m\u1EDBi)" },
        { category: "T\u1EF7 l\u1EC7 Tu\xE2n th\u1EE7 Quy tr\xECnh", indicators: "\u2265 96% qua ch\u1EA5m \u0111i\u1EC3m QA ng\u1EABu nhi\xEAn h\xE0ng tu\u1EA7n" },
        { category: "Gi\u1EA3m Sai s\xF3t Nghi\u1EC7p v\u1EE5", indicators: "L\u1ED7i thao t\xE1c/ch\xEDnh s\xE1ch gi\u1EA3m xu\u1ED1ng < 1% t\u1ED5ng l\u01B0\u1EE3ng ca" },
        { category: "Hi\u1EC7u qu\u1EA3 Gi\u1EA3i quy\u1EBFt L\u1EA7n \u0111\u1EA7u", indicators: "FCR t\u0103ng th\xEAm +15% nh\u1EDD ph\xE2n quy\u1EC1n r\xF5 v\xE0 tra c\u1EE9u nhanh" },
        { category: "C\u1EADp nh\u1EADt T\xE0i li\u1EC7u K\u1ECBp th\u1EDDi", indicators: "100% thay \u0111\u1ED5i ch\xEDnh s\xE1ch \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt tr\u01B0\u1EDBc th\u1EDDi \u0111i\u1EC3m hi\u1EC7u l\u1EF1c" }
      ],
      outro: "Kho tri th\u1EE9c Knowledge Base t\u1EF1 \u0111\u1ED9ng ghi nh\u1EADn s\u1ED1 l\u01B0\u1EE3t truy c\u1EADp v\xE0 \u0111i\u1EC3m h\u1EEFu \xEDch c\u1EE7a t\u1EEBng b\xE0i vi\u1EBFt \u0111\u1EC3 li\xEAn t\u1EE5c t\u1ED1i \u01B0u."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Chuy\xEAn gia Chu\u1EA9n h\xF3a Quy tr\xECnh V\u1EADn h\xE0nh tr\u1EF1c ti\u1EBFp ki\u1EBFn t\u1EA1o h\u1EC7 th\u1ED1ng quy tr\xECnh chu\u1EA9n, tr\xE1ch nhi\u1EC7m bao g\u1ED3m:",
      items: [
        { role: "Ki\u1EC3m to\xE1n lu\u1ED3ng", desc: "Ph\xE1t hi\u1EC7n c\xE1c \u0111i\u1EC3m \u0111\u1EE9t g\xE3y, b\u01B0\u1EDBc l\u1EB7p th\u1EEBa v\xE0 s\u1EF1 thi\u1EBFu nh\u1EA5t qu\xE1n trong c\xE1ch l\xE0m hi\u1EC7n t\u1EA1i." },
        { role: "Ki\u1EBFn tr\xFAc Visual SOP", desc: "Thi\u1EBFt l\u1EADp chu\u1EA9n tr\xECnh b\xE0y s\u01A1 \u0111\u1ED3 lu\u1ED3ng v\xE0 c\xE2y th\u01B0 m\u1EE5c tri th\u1EE9c th\u1ED1ng nh\u1EA5t to\xE0n ph\xF2ng." },
        { role: "\u0110\xE0m ph\xE1n OLA", desc: "L\xE0m vi\u1EC7c v\u1EDBi c\xE1c tr\u01B0\u1EDFng b\u1ED9 ph\u1EADn li\xEAn quan \u0111\u1EC3 ch\u1ED1t th\u1EDDi h\u1EA1n cam k\u1EBFt v\xE0 lu\u1EADt chuy\u1EC3n c\u1EA5p." },
        { role: "Ki\u1EC3m so\xE1t r\u1EE7i ro", desc: "Ph\u1ED1i h\u1EE3p Ph\xE1p ch\u1EBF v\xE0 B\u1EA3o m\u1EADt chu\u1EA9n h\xF3a ti\xEAu chu\u1EA9n x\xE1c minh th\xF4ng tin kh\xE1ch h\xE0ng." },
        { role: "S\u1ED1 h\xF3a c\xF4ng c\u1EE5", desc: "T\u1ED5 ch\u1EE9c c\u1EA5u tr\xFAc t\xECm ki\u1EBFm th\xF4ng minh tr\xEAn Notion/Confluence gi\xFAp tuy\u1EBFn \u0111\u1EA7u thao t\xE1c nhanh." },
        { role: "Chuy\u1EC3n giao \u0111\xE0o t\u1EA1o", desc: "X\xE2y d\u1EF1ng b\u1ED9 c\xE2u h\u1ECFi s\xE1t h\u1EA1ch m\u1EDF v\xE0 hu\u1EA5n luy\u1EC7n Team Lead c\xE1ch h\u01B0\u1EDBng d\u1EABn theo SOP." },
        { role: "Duy tr\xEC quy tr\xECnh s\u1ED1ng", desc: "Thi\u1EBFt l\u1EADp k\u1EF7 lu\u1EADt r\xE0 so\xE1t \u0111\u1ECBnh k\u1EF3 v\xE0 b\u1EA3o \u0111\u1EA3m m\u1ECDi thay \u0111\u1ED5i s\u1EA3n ph\u1EA9m \u0111\u1EC1u \u0111i k\xE8m c\u1EADp nh\u1EADt SOP." }
      ]
    },
    expectedOutcomes: {
      intro: "B\u1ED9 quy tr\xECnh chu\u1EA9n h\xF3a t\u1EA1o ra b\u01B0\u1EDBc chuy\u1EC3n m\xECnh c\u0103n b\u1EA3n v\u1EC1 t\xEDnh chuy\xEAn nghi\u1EC7p v\xE0 kh\u1EA3 n\u0103ng nh\xE2n r\u1ED9ng c\u1EE7a kh\u1ED1i CSKH:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: 'Ch\u1EA5m d\u1EE9t ph\u1EE5 thu\u1ED9c v\xE0o "nh\xE2n s\u1EF1 g\u1EA1o c\u1ED9i"; tri th\u1EE9c n\u1EB1m \u1EDF h\u1EC7 th\u1ED1ng ch\u1EE9 kh\xF4ng \u1EDF c\xE1 nh\xE2n.' },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "X\u1EED l\xFD nh\u1EA5t qu\xE1n gi\u1EEFa c\xE1c ca tr\u1EF1c v\xE0 c\xE1c k\xEAnh; gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m t\xECnh tr\u1EA1ng chuy\u1EC3n v\xF2ng vo." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Nh\xE2n vi\xEAn m\u1EDBi t\u1EF1 tin b\u1EAFt nh\u1ECBp ch\u1EC9 sau 10 ng\xE0y; gi\u1EA3m \xE1p l\u1EF1c ph\u1EA3i nh\u1EDB m\xE1y m\xF3c h\xE0ng tr\u0103m quy \u0111\u1ECBnh." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Knowledge Base tr\u1EF1c tuy\u1EBFn tr\u1EDF th\xE0nh n\u1EC1n t\u1EA3ng d\u1EEF li\u1EC7u s\u1EA1ch chu\u1EA9n b\u1ECB cho AI Copilot v\xE0 Chatbot sau n\xE0y." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Nh\u1EADn \u0111\u01B0\u1EE3c th\xF4ng tin ch\xEDnh x\xE1c, \u0111\u1ED3ng nh\u1EA5t v\xE0 x\u1EED l\xFD nhanh g\u1ECDn h\u01A1n \u1EDF m\u1ECDi \u0111i\u1EC3m ch\u1EA1m." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m 65% chi ph\xED \u0111\xE0o t\u1EA1o v\xE0 d\u1EC5 d\xE0ng m\u1EDF r\u1ED9ng quy m\xF4 sang nhi\u1EC1u \u0111\u1ED1i t\xE1c BPO m\xE0 v\u1EABn gi\u1EEF chu\u1EA9n." }
      ],
      outro: "Th\u01B0 vi\u1EC7n Visual SOP \u0111\u01B0\u1EE3c nghi\u1EC7m thu tr\u1EDF th\xE0nh b\u1ED9 c\u1EA9m nang v\u1EADn h\xE0nh chu\u1EA9n c\u1EE7a doanh nghi\u1EC7p."
    },
    philosophy: {
      paragraphs: [
        "M\u1ED9t quy tr\xECnh t\u1ED1t kh\xF4ng ph\u1EA3i l\xE0 b\u1EA3n v\u0103n b\u1EA3n d\xE0i d\xF2ng \u0111\u1EC3 l\u01B0u trong t\u1EE7 kh\xF3a khi thanh tra, m\xE0 l\xE0 ng\u01B0\u1EDDi d\u1EABn \u0111\u01B0\u1EDDng tr\u1EF1c quan gi\xFAp nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u t\u1EF1 tin ra quy\u1EBFt \u0111\u1ECBnh \u0111\xFAng ch\u1EC9 trong v\xE0i gi\xE2y c\u0103ng th\u1EB3ng nh\u1EA5t.",
        "Khi chu\u1EA9n h\xF3a \u0111\u01B0\u1EE3c quy tr\xECnh th\xE0nh ng\xF4n ng\u1EEF h\xECnh \u1EA3nh v\xE0 t\xEDch h\u1EE3p ngay v\xE0o c\xF4ng c\u1EE5 l\xE0m vi\u1EC7c, doanh nghi\u1EC7p kh\xF4ng ch\u1EC9 gi\u1EA3m sai s\xF3t m\xE0 c\xF2n gi\u1EA3i ph\xF3ng tr\xED nh\u1EDB c\u1EE7a con ng\u01B0\u1EDDi \u0111\u1EC3 h\u1ECD t\u1EADp trung l\u1EAFng nghe v\xE0 th\u1EA5u c\u1EA3m kh\xE1ch h\xE0ng.",
        "Chu\u1EA9n h\xF3a h\xF4m nay ch\xEDnh l\xE0 ti\u1EC1n \u0111\u1EC1 b\u1EAFt bu\u1ED9c cho t\u1EF1 \u0111\u1ED9ng h\xF3a v\xE0 tr\xED tu\u1EC7 nh\xE2n t\u1EA1o ng\xE0y mai: kh\xF4ng th\u1EC3 t\u1EF1 \u0111\u1ED9ng h\xF3a m\u1ED9t quy tr\xECnh v\u1ED1n \u0111ang h\u1ED7n lo\u1EA1n."
      ],
      coreMessage: "Quy tr\xECnh chu\u1EA9n h\xF3a, v\u1EADn h\xE0nh m\u01B0\u1EE3t m\xE0, ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED3ng nh\u1EA5t."
    }
  },
  p2_2: {
    subtitleEn: "True Omnichannel Support Hub & Intelligent Routing Optimization",
    tagline: "H\u1EE3p nh\u1EA5t m\u1ECDi k\xEAnh \u2013 M\u1ED9t m\xE0n h\xECnh duy nh\u1EA5t \u2013 \u0110\u1ECBnh tuy\u1EBFn th\xF4ng minh \u2013 Tr\u1EA3i nghi\u1EC7m li\u1EC1n m\u1EA1ch.",
    overview: [
      "T\xEDch h\u1EE3p v\xE0 t\u1ED1i \u01B0u h\u1EC7 th\u1ED1ng h\u1ED7 tr\u1EE3 \u0111a k\xEAnh l\xE0 d\u1EF1 \xE1n t\xE1i c\u1EA5u tr\xFAc h\u1EA1 t\u1EA7ng ti\u1EBFp nh\u1EADn t\u01B0\u01A1ng t\xE1c nh\u1EB1m h\u1EE3p nh\u1EA5t to\xE0n b\u1ED9 k\xEAnh Hotline, Livechat, Email, M\u1EA1ng x\xE3 h\u1ED9i v\xE0 In-app Support v\u1EC1 m\u1ED9t kh\xF4ng gian l\xE0m vi\u1EC7c duy nh\u1EA5t (Single Agent Workspace), x\xF3a b\u1ECF ho\xE0n to\xE0n ma s\xE1t chuy\u1EC3n k\xEAnh.",
      "Kh\xE1c v\u1EDBi m\xF4 h\xECnh \u0111a k\xEAnh r\u1EDDi r\u1EA1c (Multichannel) n\u01A1i m\u1ED7i k\xEAnh ch\u1EA1y m\u1ED9t ph\u1EA7n m\u1EC1m ri\xEAng v\xE0 kh\xE1ch h\xE0ng ph\u1EA3i tr\xECnh b\xE0y l\u1EA1i v\u1EA5n \u0111\u1EC1 t\u1EEB \u0111\u1EA7u, d\u1EF1 \xE1n ki\u1EBFn t\u1EA1o n\u1EC1n t\u1EA3ng Omnichannel th\u1EF1c th\u1EE5 v\u1EDBi ng\u1EEF c\u1EA3nh h\u1ED9i tho\u1EA1i \u0111\u1ED3ng b\u1ED9 t\u1EE9c th\xEC v\xE0 thu\u1EADt to\xE1n \u0111\u1ECBnh tuy\u1EBFn theo k\u1EF9 n\u0103ng (Skill-based Routing).",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m V\u1EADn h\xE0nh H\u1ED7 tr\u1EE3 \u0110a k\xEAnh, tr\u1ECDng t\xE2m l\xE0 t\u1ED1i \u01B0u ki\u1EBFn tr\xFAc k\u1EBFt n\u1ED1i t\u1ED5ng \u0111\xE0i \u2013 CRM, tinh gi\u1EA3n thao t\xE1c ph\xEDm t\u1EAFt cho Agent v\xE0 c\xE2n b\u1EB1ng t\u1EA3i th\xF4ng minh, gi\xFAp t\u0103ng 140% n\u0103ng su\u1EA5t x\u1EED l\xFD v\xE0 gi\u1EA3m 35% chi ph\xED c\u01B0\u1EDBc vi\u1EC5n th\xF4ng."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi h\u1EE3p nh\u1EA5t h\u1EC7 th\u1ED1ng \u0111a k\xEAnh, m\xF4 h\xECnh h\u1ED7 tr\u1EE3 kh\xE1ch h\xE0ng r\u1EDDi r\u1EA1c \u0111\xE3 t\u1EA1o ra 7 n\xFAt th\u1EAFt l\u1EDBn v\u1EC1 tr\u1EA3i nghi\u1EC7m v\xE0 chi ph\xED:",
      challenges: [
        "Nh\xE2n vi\xEAn ph\u1EA3i m\u1EDF \u0111\u1ED3ng th\u1EDDi 4\u20135 c\u1EEDa s\u1ED5 ph\u1EA7n m\u1EC1m kh\xE1c nhau (Softphone, Livechat, Email, CRM, Facebook), thao t\xE1c ch\u1EADm v\xE0 d\u1EC5 b\u1ECF s\xF3t tin nh\u1EAFn.",
        "D\u1EEF li\u1EC7u gi\u1EEFa c\xE1c k\xEAnh b\u1ECB \u0111\u1EE9t g\xE3y: kh\xE1ch h\xE0ng chat ch\u01B0a xong g\u1ECDi l\xEAn Hotline ph\u1EA3i k\u1EC3 l\u1EA1i to\xE0n b\u1ED9 c\xE2u chuy\u1EC7n t\u1EEB \u0111\u1EA7u.",
        "Ph\xE2n b\u1ED5 y\xEAu c\u1EA7u theo ki\u1EC3u chia \u0111\u1EC1u c\u01A1 h\u1ECDc (Round-robin), kh\xF4ng ph\xE2n bi\u1EC7t \u0111\u1ED9 kh\xF3 khi\u1EBFn ca ph\u1EE9c t\u1EA1p r\u01A1i v\xE0o nh\xE2n vi\xEAn m\u1EDBi.",
        "Chi ph\xED c\u01B0\u1EDBc vi\u1EC5n th\xF4ng v\xE0 b\u1EA3n quy\u1EC1n nhi\u1EC1u ph\u1EA7n m\u1EC1m t\u1ED5ng \u0111\xE0i/chat r\u1EDDi r\u1EA1c t\u0103ng cao theo quy m\xF4 ng\u01B0\u1EDDi d\xF9ng.",
        "Kh\xF3 \u0111o l\u01B0\u1EDDng n\u0103ng su\u1EA5t th\u1EF1c v\xE0 \u0111i\u1EC1u ph\u1ED1i nh\xE2n s\u1EF1 linh ho\u1EA1t gi\u1EEFa k\xEAnh Call v\xE0 Chat trong c\xE1c khung gi\u1EDD bi\u1EBFn \u0111\u1ED9ng t\u1EA3i.",
        "Th\u1EDDi gian ch\u1EDD ph\u1EA3n h\u1ED3i (SLA) k\xEAnh Chat v\xE0 Social tr\u1ED3i s\u1EE5t th\u1EA5t th\u01B0\u1EDDng v\xE0o gi\u1EDD cao \u0111i\u1EC3m do thi\u1EBFu c\u01A1 ch\u1EBF ki\u1EC3m so\xE1t h\xE0ng \u0111\u1EE3i h\u1EE3p nh\u1EA5t.",
        "Qu\u1EA3n l\xFD ca kh\xF4ng th\u1EC3 gi\xE1m s\xE1t tr\u1EA1ng th\xE1i s\u1EB5n s\xE0ng (Available/Busy/ACW) c\u1EE7a nh\xE2n s\u1EF1 \u0111a n\u0103ng tr\xEAn m\u1ED9t m\xE0n h\xECnh t\u1EADp trung."
      ],
      challengeTitles: [
        "Qu\xE1 t\u1EA3i c\u1EEDa s\u1ED5",
        "\u0110\u1EE9t g\xE3y ng\u1EEF c\u1EA3nh",
        "Chia ca c\u01A1 h\u1ECDc",
        "\u0110\u1ED9i chi ph\xED k\xEAnh",
        "Kh\xF3 \u0111i\u1EC1u ph\u1ED1i ch\xE9o",
        "Tr\u01B0\u1EE3t SLA gi\u1EDD cao",
        "M\xF9 tr\u1EA1ng th\xE1i ca"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai n\u1EC1n t\u1EA3ng Omnichannel h\u1EE3p nh\u1EA5t tr\xEAn m\u1ED9t m\xE0n h\xECnh l\xE0m vi\u1EC7c duy nh\u1EA5t k\u1EBFt h\u1EE3p \u0111\u1ECBnh tuy\u1EBFn th\xF4ng minh theo k\u1EF9 n\u0103ng v\xE0 t\u1ED1i \u01B0u h\u1EA1 t\u1EA7ng SIP/WebRTC."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu h\u1EE3p nh\u1EA5t kh\xF4ng gian",
        items: [
          "\u0110\u01B0a 100% k\xEAnh t\u01B0\u01A1ng t\xE1c (Voice, Chat, Email, Social, App Ticket) v\u1EC1 m\u1ED9t giao di\u1EC7n Single Agent Workspace duy nh\u1EA5t.",
          "\u0110\u1ED3ng b\u1ED9 l\u1ECBch s\u1EED h\u1ED9i tho\u1EA1i xuy\xEAn k\xEAnh theo th\u1EDDi gian th\u1EF1c v\u1EDBi \u0111\u1ED9 tr\u1EC5 b\u1EB1ng 0 khi kh\xE1ch h\xE0ng chuy\u1EC3n k\xEAnh.",
          "Cung c\u1EA5p \u0111\u1EA7y \u0111\u1EE7 h\u1ED3 s\u01A1 giao d\u1ECBch v\xE0 ng\u1EEF c\u1EA3nh v\u1EA5n \u0111\u1EC1 ngay tr\xEAn m\xE0n h\xECnh ti\u1EBFp nh\u1EADn (Screen Pop-up)."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu \u0111\u1ECBnh tuy\u1EBFn & n\u0103ng su\u1EA5t",
        items: [
          "Tri\u1EC3n khai \u0111\u1ECBnh tuy\u1EBFn th\xF4ng minh (Skill-based & VIP Priority Routing) k\u1EBFt n\u1ED1i \u0111\xFAng kh\xE1ch h\xE0ng v\u1EDBi \u0111\xFAng chuy\xEAn vi\xEAn.",
          "T\u1ED1i \u01B0u ph\xEDm t\u1EAFt, tr\u1EA1ng th\xE1i blended (Call/Chat linh ho\u1EA1t) \u0111\u1EC3 n\xE2ng n\u0103ng su\u1EA5t ti\u1EBFp nh\u1EADn x\u1EED l\xFD l\xEAn +140%.",
          "N\xE2ng t\u1EF7 l\u1EC7 \u0111\xE1p \u1EE9ng SLA k\xEAnh Chat \u0111\u1EA1t \u2265 99% v\xE0 duy tr\xEC t\u1EF7 l\u1EC7 b\u1ECF cu\u1ED9c g\u1ECDi \u1EDF m\u1EE9c t\u1ED1i thi\u1EC3u."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1i \u01B0u chi ph\xED h\u1EA1 t\u1EA7ng",
        items: [
          "Chuy\u1EC3n \u0111\u1ED5i k\u1EBFt n\u1ED1i t\u1ED5ng \u0111\xE0i sang ki\u1EBFn tr\xFAc VoIP/WebRTC & In-app Call gi\xFAp gi\u1EA3m 35% c\u01B0\u1EDBc vi\u1EC5n th\xF4ng h\xE0ng th\xE1ng.",
          "Lo\u1EA1i b\u1ECF chi ph\xED b\u1EA3n quy\u1EC1n tr\xF9ng l\u1EB7p t\u1EEB c\xE1c c\xF4ng c\u1EE5 chat/social r\u1EDDi r\u1EA1c.",
          "Thi\u1EBFt l\u1EADp kh\u1EA3 n\u0103ng co gi\xE3n dung l\u01B0\u1EE3ng t\u1EE9c th\xEC (Auto-scaling) cho c\xE1c \u0111\u1EE3t Mega Campaign."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ki\u1EBFn tr\xFAc t\u1ED5ng th\u1EC3 Omnichannel & b\u1EA3n \u0111\u1ED3 lu\u1ED3ng \u0111i\u1EC3m ch\u1EA1m",
        intro: "Thi\u1EBFt k\u1EBF l\u1EA1i ki\u1EBFn tr\xFAc k\u1EBFt n\u1ED1i gi\u1EEFa c\xE1c k\xEAnh giao ti\u1EBFp \u0111\u1EA7u v\xE0o v\xE0 l\xF5i x\u1EED l\xFD trung t\xE2m.",
        tasks: [
          "\u0110\xE1nh gi\xE1 h\u1EA1 t\u1EA7ng t\u1ED5ng \u0111\xE0i, c\xF4ng c\u1EE5 Livechat, Fanpage/Zalo OA, Email v\xE0 c\u1ED5ng h\u1ED7 tr\u1EE3 tr\xEAn App hi\u1EC7n c\xF3.",
          "V\u1EBD ki\u1EBFn tr\xFAc h\u1EE3p nh\u1EA5t d\u1EEF li\u1EC7u \u0111\u1ECBnh danh kh\xE1ch h\xE0ng (Unified Customer ID) qua s\u1ED1 \u0111i\u1EC7n tho\u1EA1i, email v\xE0 User ID.",
          "Thi\u1EBFt k\u1EBF lu\u1ED3ng h\u1EE3p nh\u1EA5t h\u1ED9i tho\u1EA1i (Unified Thread) \u0111\u1EC3 m\u1ECDi k\xEAnh \u0111\u1ED5 v\u1EC1 chung m\u1ED9t d\xF2ng th\u1EDDi gian t\u01B0\u01A1ng t\xE1c.",
          "X\xE1c \u0111\u1ECBnh ti\xEAu chu\u1EA9n d\u1EEF li\u1EC7u truy\u1EC1n qua API gi\u1EEFa h\u1EC7 th\u1ED1ng Telephony/Chat v\xE0 CRM.",
          "L\u1EADp k\u1EBF ho\u1EA1ch chuy\u1EC3n \u0111\u1ED5i t\u1EEBng k\xEAnh (Cutover Plan) b\u1EA3o \u0111\u1EA3m kh\xF4ng gi\xE1n \u0111o\u1EA1n d\u1ECBch v\u1EE5 \u0111ang ch\u1EA1y."
        ],
        deliverable: "B\u1EA3n v\u1EBD Ki\u1EBFn tr\xFAc Omnichannel Hub v\xE0 K\u1EBF ho\u1EA1ch chuy\u1EC3n \u0111\u1ED5i an to\xE0n kh\xF4ng gi\xE1n \u0111o\u1EA1n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Tri\u1EC3n khai kh\xF4ng gian l\xE0m vi\u1EC7c h\u1EE3p nh\u1EA5t (Single Workspace)",
        intro: "Thi\u1EBFt k\u1EBF giao di\u1EC7n x\u1EED l\xFD t\u1EADp trung gi\xFAp Agent thao t\xE1c m\u01B0\u1EE3t m\xE0 m\xE0 kh\xF4ng c\u1EA7n chuy\u1EC3n tab tr\xECnh duy\u1EC7t.",
        tasks: [
          "T\xEDch h\u1EE3p thanh \u0111i\u1EC1u khi\u1EC3n cu\u1ED9c g\u1ECDi (Softphone WebRTC), khung chat \u0111a k\xEAnh v\xE0 h\u1ED9p th\u01B0 ticket v\xE0o c\xF9ng m\xE0n h\xECnh CRM.",
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF b\u1EADt m\xE0n h\xECnh th\xF4ng tin kh\xE1ch h\xE0ng t\u1EE9c th\xEC (CTI Screen Pop-up) tr\u01B0\u1EDBc khi Agent b\u1EAFt m\xE1y.",
          "C\xE0i \u0111\u1EB7t h\u1EC7 th\u1ED1ng ph\xEDm t\u1EAFt nhanh, ch\xE8n m\u1EABu c\xE2u v\xE0 t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n th\xF4ng tin sau cu\u1ED9c g\u1ECDi (Auto-Wrap-up).",
          "Hi\u1EC3n th\u1ECB d\xF2ng th\u1EDDi gian xuy\xEAn k\xEAnh gi\xFAp Agent th\u1EA5y ngay kh\xE1ch h\xE0ng v\u1EEBa chat g\xEC tr\u01B0\u1EDBc khi g\u1ECDi \u0111i\u1EC7n.",
          "T\u1ED1i \u01B0u b\u1ED1 c\u1EE5c hi\u1EC3n th\u1ECB gi\u1EA3m 50% s\u1ED1 l\u1EA7n click chu\u1ED9t v\xE0 chuy\u1EC3n c\u1EEDa s\u1ED5 tr\xEAn m\u1ED7i y\xEAu c\u1EA7u."
        ],
        deliverable: "Giao di\u1EC7n Single Agent Workspace h\u1EE3p nh\u1EA5t t\xEDch h\u1EE3p \u0111\u1EA7y \u0111\u1EE7 Voice, Chat, Email v\xE0 Social."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "C\u1EA5u h\xECnh \u0111\u1ECBnh tuy\u1EBFn th\xF4ng minh & Smart IVR",
        intro: "\u0110\u01B0a m\u1ED7i y\xEAu c\u1EA7u \u0111\u1EBFn \u0111\xFAng ng\u01B0\u1EDDi gi\u1EA3i quy\u1EBFt t\u1ED1t nh\u1EA5t trong th\u1EDDi gian ng\u1EAFn nh\u1EA5t.",
        tasks: [
          "Thi\u1EBFt k\u1EBF c\xE2y t\u1ED5ng \u0111\xE0i t\u1EF1 \u0111\u1ED9ng Smart IVR r\xFAt g\u1ECDn t\u1ED1i \u0111a 2 t\u1EA7ng b\u1EA5m ph\xEDm v\xE0 c\xE1 nh\xE2n h\xF3a theo tr\u1EA1ng th\xE1i t\xE0i kho\u1EA3n.",
          "Thi\u1EBFt l\u1EADp lu\u1EADt Skill-based Routing ph\xE2n lo\u1EA1i Agent theo k\u1EF9 n\u0103ng nghi\u1EC7p v\u1EE5, ng\xF4n ng\u1EEF v\xE0 c\u1EA5p \u0111\u1ED9 kinh nghi\u1EC7m.",
          "C\u1EA5u h\xECnh lu\u1ED3ng \u01B0u ti\xEAn (VIP/Urgent Lane) cho kh\xE1ch h\xE0ng gi\xE1 tr\u1ECB cao ho\u1EB7c c\xE1c s\u1EF1 c\u1ED1 t\xE0i ch\xEDnh kh\u1EA9n c\u1EA5p.",
          "Thi\u1EBFt l\u1EADp Sticky Agent t\u1EF1 \u0111\u1ED9ng n\u1ED1i l\u1EA1i v\u1EDBi chuy\xEAn vi\xEAn v\u1EEBa h\u1ED7 tr\u1EE3 n\u1EBFu kh\xE1ch h\xE0ng li\xEAn h\u1EC7 l\u1EA1i trong 24 gi\u1EDD.",
          "C\u1EA5u h\xECnh ng\u01B0\u1EE1ng chia t\u1EA3i (Concurrency Limit: t\u1ED1i \u0111a 3\u20134 phi\xEAn chat \u0111\u1ED3ng th\u1EDDi ho\u1EB7c t\u1EF1 \u0111\u1ED9ng kh\xF3a chat khi \u0111ang nghe g\u1ECDi)."
        ],
        note: "C\u01A1 ch\u1EBF Blended Agent t\u1EF1 \u0111\u1ED9ng chuy\u1EC3n \u0111\u1ED5i nh\xE2n s\u1EF1 t\u1EEB k\xEAnh g\u1ECDi sang tr\u1EF1c chat ch\u1EC9 trong 1 click khi h\xE0ng \u0111\u1EE3i thay \u0111\u1ED5i.",
        deliverable: "B\u1ED9 quy t\u1EAFc \u0110\u1ECBnh tuy\u1EBFn Th\xF4ng minh (Routing Engine) v\xE0 C\xE2y k\u1ECBch b\u1EA3n Smart IVR m\u1EDBi."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "T\u1ED1i \u01B0u h\u1EA1 t\u1EA7ng vi\u1EC5n th\xF4ng & In-app Call ti\u1EBFt ki\u1EC7m chi ph\xED",
        intro: "Hi\u1EC7n \u0111\u1EA1i h\xF3a k\xEAnh tho\u1EA1i nh\u1EB1m n\xE2ng ch\u1EA5t l\u01B0\u1EE3ng \xE2m thanh v\xE0 c\u1EAFt gi\u1EA3m m\u1EA1nh chi ph\xED c\u01B0\u1EDBc.",
        tasks: [
          "T\xE1i \u0111\xE0m ph\xE1n \u0111\u1EA7u s\u1ED1 SIP Trunking v\xE0 chuy\u1EC3n h\u01B0\u1EDBng \u0111i\u1EC1u ph\u1ED1i l\u01B0u l\u01B0\u1EE3ng th\xF4ng minh theo nh\xE0 m\u1EA1ng.",
          "Tri\u1EC3n khai t\xEDnh n\u0103ng g\u1ECDi mi\u1EC5n ph\xED qua Internet tr\u1EF1c ti\u1EBFp tr\xEAn \u1EE9ng d\u1EE5ng (In-app VoIP Call) thay cho c\u01B0\u1EDBc truy\u1EC1n th\u1ED1ng.",
          "C\u1EA5u h\xECnh t\xEDnh n\u0103ng Call-back t\u1EF1 \u0111\u1ED9ng x\u1EBFp l\u1ECBch g\u1ECDi l\u1EA1i khi h\xE0ng \u0111\u1EE3i v\u01B0\u1EE3t ng\u01B0\u1EE1ng ch\u1EDD 45 gi\xE2y.",
          "Ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng \xE2m thanh (MOS Score), \u0111\u1ED9 tr\u1EC5 m\u1EA1ng v\xE0 thi\u1EBFt l\u1EADp \u0111\u01B0\u1EDDng truy\u1EC1n d\u1EF1 ph\xF2ng (Failover).",
          "T\xEDch h\u1EE3p ghi \xE2m chu\u1EA9n m\xE3 h\xF3a v\xE0 t\u1EF1 \u0111\u1ED9ng g\u1EAFn li\xEAn k\u1EBFt file nghe v\xE0o m\xE3 ticket CRM."
        ],
        deliverable: "H\u1EA1 t\u1EA7ng VoIP/SIP & In-app Call t\u1ED1i \u01B0u gi\xFAp gi\u1EA3m 35% chi ph\xED vi\u1EC5n th\xF4ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Thi\u1EBFt l\u1EADp Supervisor Wallboard & \u0111i\u1EC1u ph\u1ED1i ca tr\u1EF1c h\u1EE3p nh\u1EA5t",
        intro: "Trao cho qu\u1EA3n l\xFD ca kh\u1EA3 n\u0103ng quan s\xE1t v\xE0 c\xE2n b\u1EB1ng t\u1EA3i to\xE0n k\xEAnh theo th\u1EDDi gian th\u1EF1c.",
        tasks: [
          "X\xE2y d\u1EF1ng m\xE0n h\xECnh Wallboard gi\xE1m s\xE1t \u0111\u1ED3ng th\u1EDDi h\xE0ng \u0111\u1EE3i Call, Chat, Social v\xE0 Email tr\xEAn m\u1ED9t b\u1EA3ng \u0111i\u1EC1u khi\u1EC3n.",
          "Cung c\u1EA5p c\xF4ng c\u1EE5 nghe l\xE9n \u2013 nh\u1EAFc tho\u1EA1i \u2013 can thi\u1EC7p cu\u1ED9c g\u1ECDi (Listen/Whisper/Barge-in) h\u1ED7 tr\u1EE3 Agent t\u1EA1i ch\u1ED7.",
          "Thi\u1EBFt l\u1EADp c\u1EA3nh b\xE1o \xE2m thanh/m\xE0u s\u1EAFc khi th\u1EDDi gian ch\u1EDD v\u01B0\u1EE3t 70% ng\u01B0\u1EE1ng SLA cho ph\xE9p.",
          "Cho ph\xE9p Team Leader t\xE1i ph\xE2n b\u1ED5 k\u1EF9 n\u0103ng nh\u1EADn k\xEAnh c\u1EE7a t\u1EEBng nh\xF3m ch\u1EC9 b\u1EB1ng thao t\xE1c k\xE9o th\u1EA3.",
          "\u0110\u1ED3ng b\u1ED9 tr\u1EA1ng th\xE1i ngh\u1EC9 gi\u1EA3i lao, \u0111\xE0o t\u1EA1o, x\u1EED l\xFD sau cu\u1ED9c g\u1ECDi (Aux Codes) ph\u1EE5c v\u1EE5 ch\u1EA5m c\xF4ng v\xE0 WFM."
        ],
        deliverable: "B\u1EA3ng \u0111i\u1EC1u khi\u1EC3n Supervisor Omnichannel Wallboard v\xE0 Quy chu\u1EA9n m\xE3 tr\u1EA1ng th\xE1i Agent."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Ki\u1EC3m th\u1EED t\u1EA3i, \u0111\xE0o t\u1EA1o \u0111a n\u0103ng (Cross-skilling) & Go-live",
        intro: "Chu\u1EA9n b\u1ECB \u0111\u1ED9i ng\u0169 nh\xE2n s\u1EF1 v\u1EADn h\xE0nh thu\u1EA7n th\u1EE5c m\xF4 h\xECnh \u0111a k\xEAnh tr\u01B0\u1EDBc khi chuy\u1EC3n \u0111\u1ED5i ch\xEDnh th\u1EE9c.",
        tasks: [
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m th\u1EED \xE1p l\u1EF1c (Stress Test) m\xF4 ph\u1ECFng l\u01B0u l\u01B0\u1EE3ng g\u1EA5p 3 l\u1EA7n ng\xE0y th\u01B0\u1EDDng tr\xEAn t\u1EA5t c\u1EA3 c\xE1c k\xEAnh \u0111\u1ED3ng th\u1EDDi.",
          "\u0110\xE0o t\u1EA1o ch\xE9o (Cross-skilling) \u0111\u1EC3 nh\xE2n s\u1EF1 tuy\u1EBFn tho\u1EA1i l\xE0m ch\u1EE7 k\u1EF9 n\u0103ng x\u1EED l\xFD song song \u0111a phi\xEAn chat v\xE0 ng\u01B0\u1EE3c l\u1EA1i.",
          "Chuy\u1EC3n \u0111\u1ED5i cu\u1ED1n chi\u1EBFu t\u1EEBng nh\xF3m k\xEAnh theo l\u1ED9 tr\xECnh 3 \u0111\u1EE3t k\u1EBFt h\u1EE3p \u0111\u1ED9i ng\u0169 IT tr\u1EF1c chi\u1EBFn.",
          "Theo d\xF5i s\xE1t th\u1EDDi gian Wrap-up v\xE0 ch\u1EA5t l\u01B0\u1EE3ng ph\u1EA3n h\u1ED3i trong 2 tu\u1EA7n \u0111\u1EA7u v\u1EADn h\xE0nh t\u1EADp trung.",
          "Tinh ch\u1EC9nh c\xE1c quy t\u1EAFc ph\xE2n t\u1EA3i v\xE0 ph\xEDm t\u1EAFt d\u1EF1a tr\xEAn g\xF3p \xFD tr\u1EF1c ti\u1EBFp c\u1EE7a Agent."
        ],
        deliverable: "Bi\xEAn b\u1EA3n Stress Test \u0111\u1EA1t chu\u1EA9n v\xE0 \u0110\u1ED9i ng\u0169 Agent \u0111a n\u0103ng v\u1EADn h\xE0nh m\u01B0\u1EE3t m\xE0."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ph\xE2n t\xEDch l\u01B0u l\u01B0\u1EE3ng xuy\xEAn k\xEAnh & t\u1ED1i \u01B0u li\xEAn t\u1EE5c",
        intro: "Khai th\xE1c d\u1EEF li\u1EC7u h\u1EE3p nh\u1EA5t \u0111\u1EC3 ti\u1EBFp t\u1EE5c gi\u1EA3m t\u01B0\u01A1ng t\xE1c l\u1EB7p l\u1EA1i v\xE0 t\u0103ng t\u1EF7 l\u1EC7 t\u1EF1 gi\u1EA3i quy\u1EBFt.",
        tasks: [
          "Theo d\xF5i ch\u1EC9 s\u1ED1 Channel Switching Rate (t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng ph\u1EA3i chuy\u1EC3n k\xEAnh v\xEC kh\xF4ng \u0111\u01B0\u1EE3c gi\u1EA3i quy\u1EBFt xong).",
          "Ph\xE2n t\xEDch khung gi\u1EDD giao thoa t\u1EA3i gi\u1EEFa Call v\xE0 Chat \u0111\u1EC3 t\u1ED1i \u01B0u l\u1ECBch x\u1EBFp ca WFM.",
          "Lo\u1EA1i b\u1ECF c\xE1c b\u01B0\u1EDBc h\u1ECFi th\xF4ng tin l\u1EB7p l\u1EA1i nh\u1EDD t\u1EF1 \u0111\u1ED9ng truy\u1EC1n ng\u1EEF c\u1EA3nh x\xE1c th\u1EF1c t\u1EEB App v\xE0o phi\xEAn chat/call.",
          "R\xE0 so\xE1t hi\u1EC7u qu\u1EA3 s\u1EED d\u1EE5ng c\xE1c k\xEAnh Social/App \u0111\u1EC3 d\u1ECBch chuy\u1EC3n d\u1EA7n cu\u1ED9c g\u1ECDi \u0111\u01A1n gi\u1EA3n sang k\xEAnh s\u1ED1 chi ph\xED th\u1EA5p.",
          "\u0110\xE1nh gi\xE1 \u0111\u1ECBnh k\u1EF3 chi ph\xED tr\xEAn m\u1ED7i t\u01B0\u01A1ng t\xE1c (Cost per Contact) to\xE0n h\u1EC7 th\u1ED1ng h\xE0ng th\xE1ng."
        ],
        deliverable: "B\xE1o c\xE1o t\u1ED1i \u01B0u l\u01B0u l\u01B0\u1EE3ng \u0111a k\xEAnh \u0111\u1ECBnh k\u1EF3 v\xE0 Ch\u1EC9 s\u1ED1 gi\u1EA3m Cost-per-Contact."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng ph\u01B0\u01A1ng ph\xE1p chuy\u1EC3n \u0111\u1ED5i ki\u1EBFn tr\xFAc t\u1EEBng l\u1EDBp (Phased Omnichannel Migration) \u0111\u1EC3 n\xE2ng c\u1EA5p to\xE0n di\u1EC7n m\xE0 kh\xF4ng g\xE2y gi\xE1n \u0111o\u1EA1n tr\u1EA3i nghi\u1EC7m hi\u1EC7n t\u1EA1i.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ki\u1EC3m to\xE1n K\xEAnh & C\u01B0\u1EDBc", desc: "\u0110o l\u01B0\u1EDDng \u0111\u1ED9 tr\u1EC5 d\u1EEF li\u1EC7u, chi ph\xED vi\u1EC5n th\xF4ng v\xE0 \u0111i\u1EC3m g\xE3y chuy\u1EC3n k\xEAnh hi\u1EC7n t\u1EA1i." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF Hub & Routing", desc: "X\xE2y d\u1EF1ng m\xF4 h\xECnh Unified ID, giao di\u1EC7n Workspace v\xE0 lu\u1EADt \u0111\u1ECBnh tuy\u1EBFn k\u1EF9 n\u0103ng." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "T\xEDch h\u1EE3p & VoIP h\xF3a", desc: "K\u1EBFt n\u1ED1i API t\u1ED5ng \u0111\xE0i \u2013 CRM \u2013 Social, tri\u1EC3n khai WebRTC/In-app Call ti\u1EBFt ki\u1EC7m." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Cross-skill & Cutover", desc: "\u0110\xE0o t\u1EA1o Agent \u0111a n\u0103ng, ki\u1EC3m th\u1EED ch\u1ECBu t\u1EA3i v\xE0 chuy\u1EC3n \u0111\u1ED5i t\u1EEBng k\xEAnh an to\xE0n." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "T\u1ED1i \u01B0u T\u1EA3i & Chi ph\xED", desc: "Gi\xE1m s\xE1t SLA h\u1EE3p nh\u1EA5t, d\u1ECBch chuy\u1EC3n sang k\xEAnh s\u1ED1 v\xE0 gi\u1EA3m chi ph\xED v\u1EADn h\xE0nh." }
      ],
      outro: "Lu\xF4n duy tr\xEC \u0111\u01B0\u1EDDng d\u1EF1 ph\xF2ng h\u1EC7 th\u1ED1ng c\u0169 (Hot Standby) trong 14 ng\xE0y \u0111\u1EA7u chuy\u1EC3n \u0111\u1ED5i \u0111\u1EC3 b\u1EA3o \u0111\u1EA3m an to\xE0n tuy\u1EC7t \u0111\u1ED1i 99.99% Uptime."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 h\u1EC7 th\u1ED1ng h\u1ED7 tr\u1EE3 \u0111a k\xEAnh \u0111\u01B0\u1EE3c ch\u1EE9ng minh tr\u1EF1c ti\u1EBFp qua n\u0103ng su\u1EA5t Agent, \u0111\u1ED9 tr\u1EC5 d\u1EEF li\u1EC7u, SLA v\xE0 chi ph\xED vi\u1EC5n th\xF4ng.",
      table: [
        { category: "T\u0103ng tr\u01B0\u1EDFng N\u0103ng su\u1EA5t", indicators: "+140% n\u0103ng su\u1EA5t ti\u1EBFp nh\u1EADn x\u1EED l\xFD tr\xEAn m\u1ED7i nh\xE2n vi\xEAn nh\u1EDD 1 Workspace" },
        { category: "\u0110\xE1p \u1EE9ng SLA K\xEAnh Chat", indicators: "\u0110\u1EA1t 99% ph\u1EA3n h\u1ED3i trong cam k\u1EBFt (< 30 gi\xE2y \u2013 1 ph\xFAt)" },
        { category: "Ti\u1EBFt ki\u1EC7m Vi\u1EC5n th\xF4ng", indicators: "Gi\u1EA3m 35% chi ph\xED c\u01B0\u1EDBc tho\u1EA1i h\xE0ng th\xE1ng nh\u1EDD SIP & In-app Call" },
        { category: "\u0110\u1ED9 tr\u1EC5 D\u1EEF li\u1EC7u K\xEAnh", indicators: "0 gi\xE2y tr\u1EC5 khi chuy\u1EC3n ng\u1EEF c\u1EA3nh gi\u1EEFa Chat, Email v\xE0 Hotline" },
        { category: "T\u1EF7 l\u1EC7 Chuy\u1EC3n K\xEAnh L\u1EB7p", indicators: "Gi\u1EA3m >75% s\u1ED1 kh\xE1ch h\xE0ng ph\u1EA3i li\xEAn h\u1EC7 l\u1EA1i qua k\xEAnh kh\xE1c" },
        { category: "Hi\u1EC7u su\u1EA5t \u0110i\u1EC1u ph\u1ED1i Ca", indicators: "Gi\u1EA3m 40% th\u1EDDi gian nh\xE0n r\u1ED7i (Idle Time) nh\u1EDD Blended Agent" },
        { category: "\u0110\u1ED9 \u1ED5n \u0111\u1ECBnh H\u1EC7 th\u1ED1ng", indicators: "99.95% Uptime ngay c\u1EA3 trong c\xE1c khung gi\u1EDD chi\u1EBFn d\u1ECBch cao \u0111i\u1EC3m" }
      ],
      outro: "To\xE0n b\u1ED9 s\u1ED1 li\u1EC7u \u0111\u01B0\u1EE3c thu th\u1EADp \u0111\u1ED3ng b\u1ED9 tr\xEAn n\u1EC1n t\u1EA3ng Omnichannel Analytics v\xE0 \u0111\u1ED1i so\xE1t h\xE0ng th\xE1ng v\u1EDBi h\xF3a \u0111\u01A1n vi\u1EC5n th\xF4ng."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m V\u1EADn h\xE0nh H\u1ED7 tr\u1EE3 \u0110a k\xEAnh \u0111i\u1EC1u ph\u1ED1i c\u1EA3 nghi\u1EC7p v\u1EE5 l\u1EABn h\u1EA1 t\u1EA7ng k\u1EF9 thu\u1EADt, c\xE1c tr\xE1ch nhi\u1EC7m c\u1ED1t l\xF5i g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc v\u1EADn h\xE0nh", desc: "\u0110\u1ECBnh h\xECnh tr\u1EA3i nghi\u1EC7m \u0111a k\xEAnh li\u1EC1n m\u1EA1ch v\xE0 thi\u1EBFt k\u1EBF b\u1ED1 c\u1EE5c Single Agent Workspace t\u1ED1i \u01B0u thao t\xE1c." },
        { role: "Thi\u1EBFt k\u1EBF \u0111\u1ECBnh tuy\u1EBFn", desc: "X\xE2y d\u1EF1ng lu\u1EADt ph\xE2n b\u1ED5 k\u1EF9 n\u0103ng, h\xE0ng \u0111\u1EE3i \u01B0u ti\xEAn v\xE0 k\u1ECBch b\u1EA3n Smart IVR th\xF4ng minh." },
        { role: "T\u1ED1i \u01B0u vi\u1EC5n th\xF4ng", desc: "D\u1EABn d\u1EAFt chuy\u1EC3n \u0111\u1ED5i sang ki\u1EBFn tr\xFAc VoIP/In-app Call v\xE0 \u0111\xE0m ph\xE1n t\u1ED1i \u01B0u chi ph\xED nh\xE0 m\u1EA1ng." },
        { role: "\u0110i\u1EC1u ph\u1ED1i k\u1EF9 thu\u1EADt", desc: "L\xE0m vi\u1EC7c ch\u1EB7t ch\u1EBD v\u1EDBi nh\xE0 cung c\u1EA5p AICC/Zendesk v\xE0 IT n\u1ED9i b\u1ED9 \u0111\u1EC3 b\u1EA3o \u0111\u1EA3m t\xEDch h\u1EE3p API \u1ED5n \u0111\u1ECBnh." },
        { role: "Ph\xE1t tri\u1EC3n \u0111a n\u0103ng", desc: "T\u1ED5 ch\u1EE9c \u0111\xE0o t\u1EA1o ch\xE9o n\xE2ng cao n\u0103ng l\u1EF1c x\u1EED l\xFD \u0111\u1ED3ng th\u1EDDi nhi\u1EC1u k\xEAnh cho \u0111\u1ED9i ng\u0169 Agent." },
        { role: "Gi\xE1m s\xE1t th\u1EDDi gian th\u1EF1c", desc: "Thi\u1EBFt l\u1EADp chu\u1EA9n Wallboard v\xE0 quy t\u1EAFc t\xE1i \u0111i\u1EC1u ph\u1ED1i t\u1EA3i cho \u0111\u1ED9i ng\u0169 Supervisor." },
        { role: "Ki\u1EC3m so\xE1t chi ph\xED", desc: "Theo d\xF5i Cost-per-Contact t\u1EEBng k\xEAnh \u0111\u1EC3 ho\u1EA1ch \u0111\u1ECBnh chi\u1EBFn l\u01B0\u1EE3c d\u1ECBch chuy\u1EC3n t\u01B0\u01A1ng t\xE1c th\xF4ng minh." }
      ]
    },
    expectedOutcomes: {
      intro: "N\u1EC1n t\u1EA3ng h\u1ED7 tr\u1EE3 \u0111a k\xEAnh ho\xE0n ch\u1EC9nh t\u1EA1o ra l\u1EE3i th\u1EBF k\xE9p: kh\xE1ch h\xE0ng \u0111\u01B0\u1EE3c ph\u1EE5c v\u1EE5 li\u1EC1n m\u1EA1ch c\xF2n doanh nghi\u1EC7p t\u1ED1i \u01B0u tri\u1EC7t \u0111\u1EC3 chi ph\xED:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "X\xF3a b\u1ECF ranh gi\u1EDBi c\u1EE5c b\u1ED9 gi\u1EEFa team Call v\xE0 team Chat; h\xECnh th\xE0nh \u0111\u1ED9i ng\u0169 CS \u0111a n\u0103ng linh ho\u1EA1t." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "T\u0103ng 140% n\u0103ng su\u1EA5t x\u1EED l\xFD, \u0111\u01B0a SLA k\xEAnh Chat l\xEAn 99% v\xE0 kh\xF4ng b\u1ECF s\xF3t tin nh\u1EAFn Social." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Gi\u1EA3m m\u1EC7t m\u1ECFi thao t\xE1c nh\u1EDD m\u1ED9t m\xE0n h\xECnh duy nh\u1EA5t c\xF3 ph\xEDm t\u1EAFt v\xE0 ng\u1EEF c\u1EA3nh kh\xE1ch h\xE0ng \u0111\u1EA7y \u0111\u1EE7." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "H\u1EA1 t\u1EA7ng Omnichannel Hub h\u1EE3p nh\u1EA5t s\u1EB5n s\xE0ng m\u1EDF r\u1ED9ng th\xEAm k\xEAnh m\u1EDBi hay AI Bot trong t\u01B0\u01A1ng lai." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Kh\xF4ng bao gi\u1EDD ph\u1EA3i l\u1EB7p l\u1EA1i c\xE2u chuy\u1EC7n c\u0169 khi \u0111\u1ED5i k\xEAnh; nh\u1EADn ph\u1EA3n h\u1ED3i nh\u1EA5t qu\xE1n v\xE0 nhanh ch\xF3ng." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m tr\u1EF1c ti\u1EBFp 35% chi ph\xED vi\u1EC5n th\xF4ng v\xE0 gi\u1EA3m chi ph\xED ph\u1EA7n m\u1EC1m r\u1EDDi r\u1EA1c h\xE0ng n\u0103m." }
      ],
      outro: "H\u1EC7 th\u1ED1ng \u0111a k\xEAnh h\u1EE3p nh\u1EA5t \u0111\xE3 v\u1EADn h\xE0nh \u1ED5n \u0111\u1ECBnh \u1EDF quy m\xF4 l\u1EDBn v\xE0 \u0111\u01B0\u1EE3c c\xF4ng nh\u1EADn l\xE0 chu\u1EA9n h\u1EA1 t\u1EA7ng ti\u1EBFp nh\u1EADn kh\xE1ch h\xE0ng to\xE0n di\u1EC7n."
    },
    philosophy: {
      paragraphs: [
        "\u0110a k\xEAnh th\u1EF1c th\u1EE5 (True Omnichannel) kh\xF4ng \u0111\u01B0\u1EE3c \u0111\u1ECBnh ngh\u0129a b\u1EB1ng vi\u1EC7c doanh nghi\u1EC7p c\xF3 m\u1EB7t tr\xEAn bao nhi\xEAu \u1EE9ng d\u1EE5ng, m\xE0 b\u1EB1ng vi\u1EC7c kh\xE1ch h\xE0ng c\xF3 c\u1EA3m th\u1EA5y doanh nghi\u1EC7p \u0111ang ghi nh\u1EDB v\xE0 \u0111\u1ED3ng h\xE0nh xuy\xEAn su\u1ED1t trong m\u1ED9t cu\u1ED9c tr\xF2 chuy\u1EC7n duy nh\u1EA5t hay kh\xF4ng.",
        "M\u1ED7i gi\xE2y nh\xE2n vi\xEAn ph\u1EA3i chuy\u1EC3n \u0111\u1ED5i qua l\u1EA1i gi\u1EEFa n\u0103m ph\u1EA7n m\u1EC1m kh\xE1c nhau l\xE0 m\u1ED9t gi\xE2y l\xE3ng ph\xED tr\u1EA3i nghi\u1EC7m c\u1EE7a kh\xE1ch h\xE0ng. T\u1ED1i \u01B0u giao di\u1EC7n l\xE0m vi\u1EC7c cho nh\xE2n vi\xEAn ch\xEDnh l\xE0 c\xE1ch nhanh nh\u1EA5t \u0111\u1EC3 t\u1ED1i \u01B0u t\u1ED1c \u0111\u1ED9 ph\u1EE5c v\u1EE5.",
        "Khi c\xF4ng ngh\u1EC7 k\u1EBFt n\u1ED1i m\u1ECDi \u0111i\u1EC3m ch\u1EA1m v\u1EC1 m\u1ED9t d\xF2ng ch\u1EA3y th\u1ED1ng nh\u1EA5t, s\u1EE9c m\u1EA1nh th\u1EA5u c\u1EA3m c\u1EE7a con ng\u01B0\u1EDDi s\u1EBD \u0111\u01B0\u1EE3c gi\u1EA3i ph\xF3ng tr\u1ECDn v\u1EB9n."
      ],
      coreMessage: "H\u1EE3p nh\u1EA5t \u0111i\u1EC3m ch\u1EA1m, tr\u1EA3i nghi\u1EC7m m\u01B0\u1EE3t m\xE0, t\u1ED1i \u01B0u chi ph\xED."
    }
  },
  p2_4: {
    subtitleEn: "Proactive Outbound CS Campaigns & Predictive Engagement Management",
    tagline: "Ch\u1EE7 \u0111\u1ED9ng k\u1EBFt n\u1ED1i \u2013 Ph\xE2n t\u1EADp ch\xEDnh x\xE1c \u2013 K\u1ECBch b\u1EA3n tinh t\u1EBF \u2013 Gia t\u0103ng t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n.",
    overview: [
      '\u0110i\u1EC1u h\xE0nh chi\u1EBFn d\u1ECBch Outbound ch\u0103m s\xF3c kh\xE1ch h\xE0ng l\xE0 d\u1EF1 \xE1n chuy\u1EC3n d\u1ECBch CSKH t\u1EEB th\u1EBF b\u1ECB \u0111\u1ED9ng "ch\u1EDD kh\xE1ch h\xE0ng g\u1EB7p l\u1ED7i m\u1EDBi g\u1ECDi" sang th\u1EBF ch\u1EE7 \u0111\u1ED9ng ti\u1EBFp c\u1EADn c\xF3 chi\u1EBFn l\u01B0\u1EE3c qua c\xE1c ch\u01B0\u01A1ng tr\xECnh Welcome Call, kh\u1EA3o s\xE1t NPS, ch\u0103m s\xF3c VIP v\xE0 t\xE1i k\xEDch ho\u1EA1t kh\xE1ch h\xE0ng c\xF3 d\u1EA5u hi\u1EC7u r\u1EDDi b\u1ECF (Win-back).',
      "Kh\xE1c v\u1EDBi c\xE1c cu\u1ED9c g\u1ECDi telesales \u0111\u1EA1i tr\xE0 g\xE2y ph\u1EA3n c\u1EA3m, d\u1EF1 \xE1n k\u1EBFt h\u1EE3p h\u1EC7 th\u1ED1ng quay s\u1ED1 d\u1EF1 \u0111o\xE1n th\xF4ng minh (Predictive Auto-Dialer), d\u1EEF li\u1EC7u ph\xE2n t\u1EADp h\xE0nh vi ng\u01B0\u1EDDi d\xF9ng v\xE0 k\u1ECBch b\u1EA3n giao ti\u1EBFp gi\xE0u s\u1EF1 th\u1EA5u c\u1EA3m nh\u1EB1m gi\u1EA3i quy\u1EBFt v\u01B0\u1EDBng m\u1EAFc ti\u1EC1m \u1EA9n tr\u01B0\u1EDBc khi kh\xE1ch h\xE0ng r\u1EDDi \u0111i.",
      "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Chi\u1EBFn d\u1ECBch Ch\u0103m s\xF3c Ch\u1EE7 \u0111\u1ED9ng, tr\u1ECDng t\xE2m \u0111i\u1EC1u h\xE0nh l\xE0 t\u1ED1i \u01B0u ch\u1EA5t l\u01B0\u1EE3ng danh s\xE1ch g\u1ECDi (Lead Hygiene), qu\u1EA3n tr\u1ECB khung gi\u1EDD v\xE0ng t\u0103ng t\u1EF7 l\u1EC7 b\u1EAFt m\xE1y l\xEAn 88.5% v\xE0 \u0111\u1EA1t n\u0103ng su\u1EA5t 165 cu\u1ED9c k\u1EBFt n\u1ED1i/Agent/ng\xE0y, t\xE1i k\xEDch ho\u1EA1t th\xE0nh c\xF4ng 18% ng\u01B0\u1EDDi d\xF9ng ng\u1EEBng ho\u1EA1t \u0111\u1ED9ng."
    ],
    context: {
      intro: "Khi tri\u1EC3n khai ti\u1EBFp c\u1EADn ch\u1EE7 \u0111\u1ED9ng quy m\xF4 l\u1EDBn b\u1EB1ng ph\u01B0\u01A1ng ph\xE1p th\u1EE7 c\xF4ng tr\u01B0\u1EDBc \u0111\xE2y, b\u1ED9 ph\u1EADn Outbound g\u1EB7p ph\u1EA3i 7 th\xE1ch th\u1EE9c l\u1EDBn:",
      challenges: [
        "Nh\xE2n vi\xEAn b\u1EA5m s\u1ED1 th\u1EE7 c\xF4ng t\u1EEBng cu\u1ED9c g\xE2y t\u1ED1n 40\u201350% th\u1EDDi gian ch\u1EDD chu\xF4ng, thu\xEA bao b\u1EADn ho\u1EB7c sai s\u1ED1, n\u0103ng su\u1EA5t th\u1EA5p.",
        "Danh s\xE1ch g\u1ECDi l\u1EA5y \u0111\u1EA1i tr\xE0 kh\xF4ng ph\xE2n lo\u1EA1i h\xE0nh vi khi\u1EBFn k\u1ECBch b\u1EA3n thi\u1EBFu tr\xFAng \u0111\xEDch, kh\xE1ch h\xE0ng c\u1EA3m th\u1EA5y b\u1ECB l\xE0m phi\u1EC1n.",
        "T\u1EF7 l\u1EC7 b\u1EAFt m\xE1y (Contact Rate) th\u1EA5p do g\u1ECDi v\xE0o khung gi\u1EDD kh\xE1ch h\xE0ng b\u1EADn l\xE0m vi\u1EC7c ho\u1EB7c hi\u1EC3n th\u1ECB s\u1ED1 l\u1EA1 d\u1EC5 b\u1ECB ch\u1EB7n spam.",
        "K\u1ECBch b\u1EA3n g\u1ECDi thi\xEAn v\u1EC1 \u0111\u1ECDc thu\u1ED9c l\xF2ng nh\u01B0 telesales l\xE0m gi\u1EA3m thi\u1EC7n c\u1EA3m th\u01B0\u01A1ng hi\u1EC7u trong m\u1EAFt kh\xE1ch h\xE0ng hi\u1EC7n h\u1EEFu.",
        "Thi\u1EBFu c\u01A1 ch\u1EBF \u0111\u1ED3ng b\u1ED9 k\u1EBFt qu\u1EA3 cu\u1ED9c g\u1ECDi Outbound ng\u01B0\u1EE3c v\u1EC1 CRM \u0111\u1EC3 c\xE1c chi\u1EBFn d\u1ECBch sau kh\xF4ng g\u1ECDi tr\xF9ng l\u1EB7p.",
        "Kh\xF3 \u0111o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 chuy\u1EC3n \u0111\u1ED5i th\u1EF1c ch\u1EA5t sau cu\u1ED9c g\u1ECDi (nh\u01B0 m\u1EE9c \u0111\u1ED9 quay l\u1EA1i giao d\u1ECBch ho\u1EB7c \u0111i\u1EC3m h\xE0i l\xF2ng t\u0103ng th\xEAm).",
        "R\u1EE7i ro tu\xE2n th\u1EE7 quy \u0111\u1ECBnh b\u1EA3o v\u1EC7 d\u1EEF li\u1EC7u v\xE0 danh s\xE1ch t\u1EEB ch\u1ED1i nh\u1EADn cu\u1ED9c g\u1ECDi (Do-Not-Call List)."
      ],
      challengeTitles: [
        "Quay s\u1ED1 th\u1EE7 c\xF4ng",
        "Danh s\xE1ch \u0111\u1EA1i tr\xE0",
        "T\u1EF7 l\u1EC7 nh\u1EA5c m\xE1y th\u1EA5p",
        "K\u1ECBch b\u1EA3n c\u1EE9ng nh\u1EAFc",
        "G\u1ECDi tr\xF9ng d\u1EEF li\u1EC7u",
        "M\xF9 hi\u1EC7u qu\u1EA3 sau g\u1ECDi",
        "R\u1EE7i ro tu\xE2n th\u1EE7 DNC"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai h\u1EC7 th\u1ED1ng Predictive Auto-Dialer k\u1EBFt h\u1EE3p ph\xE2n kh\xFAc h\xE0nh vi th\xF4ng minh, k\u1ECBch b\u1EA3n ch\u0103m s\xF3c c\xE1 nh\xE2n h\xF3a v\xE0 chu\u1EA9n h\xF3a quy t\u1EAFc qu\u1EA3n tr\u1ECB t\u1EA7n su\u1EA5t g\u1ECDi."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu c\xF4ng ngh\u1EC7 & n\u0103ng su\u1EA5t",
        items: [
          "Tri\u1EC3n khai h\u1EC7 th\u1ED1ng quay s\u1ED1 t\u1EF1 \u0111\u1ED9ng Predictive/Preview Dialer lo\u1EA1i b\u1ECF th\u1EDDi gian ch\u1EBFt ch\u1EDD chu\xF4ng.",
          "N\xE2ng n\u0103ng su\u1EA5t ti\u1EBFp c\u1EADn l\xEAn \u2265 160 cu\u1ED9c k\u1EBFt n\u1ED1i ch\u1EA5t l\u01B0\u1EE3ng/Agent/ng\xE0y v\u1EDBi th\u1EDDi gian ch\u1EDD gi\u1EEFa c\xE1c cu\u1ED9c < 5 gi\xE2y.",
          "T\xEDch h\u1EE3p \u0111\u1ED3ng b\u1ED9 2 chi\u1EC1u k\u1EBFt qu\u1EA3 cu\u1ED9c g\u1ECDi (Call Outcome) v\xE0 ghi \xE2m tr\u1EF1c ti\u1EBFp v\xE0o h\u1ED3 s\u01A1 CRM 360."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu k\u1EBFt n\u1ED1i & gi\u1EEF ch\xE2n",
        items: [
          "T\u1ED1i \u01B0u danh s\xE1ch, \u0111\u1EA7u s\u1ED1 Brandname v\xE0 khung gi\u1EDD v\xE0ng \u0111\u1EC3 \u0111\u1EA1t t\u1EF7 l\u1EC7 k\u1EBFt n\u1ED1i th\xE0nh c\xF4ng \u2265 85\u201388.5%.",
          "T\xE1i k\xEDch ho\u1EA1t th\xE0nh c\xF4ng \u2265 18% nh\xF3m kh\xE1ch h\xE0ng c\xF3 d\u1EA5u hi\u1EC7u ng\u1EE7 \u0111\xF4ng ho\u1EB7c ng\u1EEBng giao d\u1ECBch.",
          "Thu th\u1EADp tr\u1ECDn v\u1EB9n l\xFD do r\u1EDDi b\u1ECF/v\u01B0\u1EDBng m\u1EAFc th\u1EF1c \u0111\u1ECBa ph\u1EE5c v\u1EE5 c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m v\xE0 ch\xEDnh s\xE1ch."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu tr\u1EA3i nghi\u1EC7m & tu\xE2n th\u1EE7",
        items: [
          "\u0110\u1ECBnh h\xECnh phong c\xE1ch g\u1ECDi Outbound tinh t\u1EBF, mang t\xEDnh h\u1ED7 tr\u1EE3 v\xE0 l\u1EAFng nghe, \u0111\u1EA1t CSAT cu\u1ED9c g\u1ECDi g\u1ECDi ra \u2265 95%.",
          "Ki\u1EC3m so\xE1t nghi\xEAm ng\u1EB7t quy t\u1EAFc ch\u1ED1ng g\u1ECDi l\u1EB7p (Cooling-off Period) v\xE0 danh s\xE1ch Do-Not-Call (DNC) 100%.",
          "\u0110o l\u01B0\u1EDDng ch\xEDnh x\xE1c t\u1EF7 su\u1EA5t sinh l\u1EDDi (ROI) v\xE0 t\xE1c \u0111\u1ED9ng gi\u1EEF ch\xE2n sau 30 ng\xE0y cho t\u1EEBng chi\u1EBFn d\u1ECBch."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ph\xE2n kh\xFAc d\u1EEF li\u1EC7u h\xE0nh vi & thi\u1EBFt k\u1EBF chi\u1EBFn d\u1ECBch m\u1EE5c ti\xEAu",
        intro: "X\xE1c \u0111\u1ECBnh \u0111\xFAng \u0111\u1ED1i t\u01B0\u1EE3ng kh\xE1ch h\xE0ng c\u1EA7n \u0111\u01B0\u1EE3c ch\u1EE7 \u0111\u1ED9ng ch\u0103m s\xF3c t\u1EA1i t\u1EEBng th\u1EDDi \u0111i\u1EC3m nh\u1EA1y c\u1EA3m.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p Data Team tr\xEDch xu\u1EA5t c\xE1c t\u1EADp d\u1EEF li\u1EC7u h\xE0nh vi: Ng\u01B0\u1EDDi d\xF9ng m\u1EDBi 7 ng\xE0y (Onboarding), Kh\xE1ch gi\u1EA3m t\u1EA7n su\u1EA5t giao d\u1ECBch (At-risk), Kh\xE1ch VIP v\xE0 Nh\xF3m v\u1EEBa \u0111\xE1nh gi\xE1 CSAT th\u1EA5p.",
          "L\xE0m s\u1EA1ch d\u1EEF li\u1EC7u s\u1ED1 \u0111i\u1EC7n tho\u1EA1i, lo\u1EA1i b\u1ECF s\u1ED1 tr\xF9ng v\xE0 \xE1p d\u1EE5ng b\u1ED9 l\u1ECDc Do-Not-Call (DNC) t\u1EF1 \u0111\u1ED9ng.",
          "Thi\u1EBFt k\u1EBF m\u1EE5c ti\xEAu c\u1EE5 th\u1EC3 cho 4 d\xF2ng chi\u1EBFn d\u1ECBch: Welcome Call, Proactive Care, Win-back v\xE0 Survey/NPS Follow-up.",
          "Thi\u1EBFt l\u1EADp quy t\u1EAFc t\u1EA7n su\u1EA5t li\xEAn h\u1EC7 (t\u1ED1i \u0111a s\u1ED1 l\u1EA7n g\u1ECDi/ng\xE0y v\xE0 kho\u1EA3ng c\xE1ch ng\xE0y g\u1ECDi l\u1EA1i n\u1EBFu kh\xF4ng b\u1EAFt m\xE1y).",
          "Ph\xE2n b\u1ED5 lu\u1ED3ng danh s\xE1ch theo \u0111\u1ED9 \u01B0u ti\xEAn gi\xE1 tr\u1ECB kh\xE1ch h\xE0ng \u0111\u1EC3 \u0111\u1ED9i ng\u0169 g\u1ECDi \u0111\xFAng \u0111\u1ED1i t\u01B0\u1EE3ng v\xE0ng."
        ],
        deliverable: "B\u1ED9 ph\xE2n t\u1EADp d\u1EEF li\u1EC7u h\xE0nh vi 4 nh\xF3m chi\u1EBFn d\u1ECBch v\xE0 Quy chu\u1EA9n qu\u1EA3n tr\u1ECB t\u1EA7n su\u1EA5t g\u1ECDi."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Tri\u1EC3n khai h\u1EC7 th\u1ED1ng Predictive Dialer & Voice Brandname",
        intro: "T\u1EF1 \u0111\u1ED9ng h\xF3a quy tr\xECnh quay s\u1ED1 v\xE0 n\xE2ng cao m\u1EE9c \u0111\u1ED9 tin c\u1EADy khi cu\u1ED9c g\u1ECDi hi\u1EC3n th\u1ECB tr\xEAn m\xE0n h\xECnh kh\xE1ch h\xE0ng.",
        tasks: [
          "C\u1EA5u h\xECnh ch\u1EBF \u0111\u1ED9 quay s\u1ED1 Predictive Dialer cho chi\u1EBFn d\u1ECBch \u0111\u1EA1i tr\xE0 v\xE0 Preview Dialer cho nh\xF3m kh\xE1ch h\xE0ng VIP c\u1EA7n \u0111\u1ECDc k\u1EF9 h\u1ED3 s\u01A1 tr\u01B0\u1EDBc khi g\u1ECDi.",
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng l\u1ECDc m\xE1y b\u1EADn, s\u1ED1 kh\xF4ng li\xEAn l\u1EA1c \u0111\u01B0\u1EE3c v\xE0 h\u1ED9p th\u01B0 tho\u1EA1i \u0111\u1EC3 ch\u1EC9 chuy\u1EC3n cu\u1ED9c g\u1ECDi c\xF3 ng\u01B0\u1EDDi nghe th\u1EADt cho Agent.",
          "\u0110\u0103ng k\xFD \u0111\u1ECBnh danh cu\u1ED9c g\u1ECDi th\u01B0\u01A1ng hi\u1EC7u (Voice Brandname) hi\u1EC3n th\u1ECB t\xEAn c\xF4ng ty uy t\xEDn khi \u0111\u1ED5 chu\xF4ng.",
          "C\u1EA5u h\xECnh quy t\u1EAFc th\u1EED g\u1ECDi l\u1EA1i th\xF4ng minh theo m\xFAi gi\u1EDD (Time-zone & Best-time-to-call) d\u1EF1a tr\xEAn l\u1ECBch s\u1EED b\u1EAFt m\xE1y.",
          "Thi\u1EBFt l\u1EADp t\xEDnh n\u0103ng h\u1EB9n l\u1ECBch g\u1ECDi l\u1EA1i t\u1EF1 \u0111\u1ED9ng (Scheduled Callback) khi kh\xE1ch h\xE0ng b\xE1o \u0111ang b\u1EADn."
        ],
        note: "Thu\u1EADt to\xE1n Predictive \u0111\u01B0\u1EE3c \u0111i\u1EC1u ch\u1EC9nh t\u1EF7 l\u1EC7 r\u1EDBt cu\u1ED9c g\u1ECDi (Abandonment Rate) lu\xF4n d\u01B0\u1EDBi 2% \u0111\u1EC3 tr\xE1nh l\xE0m kh\xE1ch h\xE0ng nh\u1EA5c m\xE1y kh\xF4ng th\u1EA5y ng\u01B0\u1EDDi nghe.",
        deliverable: "H\u1EC7 th\u1ED1ng Predictive/Preview Dialer t\xEDch h\u1EE3p Voice Brandname v\u1EADn h\xE0nh \u0111\u1ED3ng b\u1ED9 CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "X\xE2y d\u1EF1ng k\u1ECBch b\u1EA3n \u0111\u1ED1i tho\u1EA1i c\xE1 nh\xE2n h\xF3a & x\u1EED l\xFD t\u1EEB ch\u1ED1i",
        intro: "Chuy\u1EC3n h\xF3a cu\u1ED9c g\u1ECDi ra th\xE0nh tr\u1EA3i nghi\u1EC7m d\u1ECBch v\u1EE5 \u1EA5m \xE1p, h\u1EEFu \xEDch thay v\xEC c\u1EA3m gi\xE1c b\u1ECB l\xE0m phi\u1EC1n.",
        tasks: [
          "Thi\u1EBFt k\u1EBF k\u1ECBch b\u1EA3n m\u1EDF \u0111\u1EA7u 10 gi\xE2y \u0111\u1EA7u ti\xEAn n\xEAu r\xF5 danh t\xEDnh, th\u01B0\u01A1ng hi\u1EC7u v\xE0 gi\xE1 tr\u1ECB mang l\u1EA1i cho kh\xE1ch h\xE0ng.",
          "X\xE2y d\u1EF1ng nh\xE1nh h\u1ED9i tho\u1EA1i linh ho\u1EA1t theo d\u1EEF li\u1EC7u ng\u1EEF c\u1EA3nh (v\xED d\u1EE5: th\u1EA5y kh\xE1ch v\u1EEBa g\u1EB7p l\u1ED7i \u0111\u0103ng nh\u1EADp ho\u1EB7c ch\u01B0a k\xEDch ho\u1EA1t \u01B0u \u0111\xE3i).",
          "Chu\u1EA9n b\u1ECB th\u01B0 vi\u1EC7n x\u1EED l\xFD c\xE1c t\xECnh hu\u1ED1ng th\u01B0\u1EDDng g\u1EB7p: kh\xE1ch b\u1EADn, kh\xE1ch qu\xEAn s\u1EA3n ph\u1EA9m, kh\xE1ch b\u1EE9c x\xFAc c\u0169.",
          "Thi\u1EBFt l\u1EADp quy t\u1EAFc d\u1EEBng g\u1ECDi ngay v\xE0 g\u1EAFn th\u1EBB DNC n\u1EBFu kh\xE1ch h\xE0ng b\xE0y t\u1ECF kh\xF4ng mu\u1ED1n nh\u1EADn cu\u1ED9c g\u1ECDi ch\u0103m s\xF3c.",
          "Ki\u1EC3m th\u1EED A/B hai phi\xEAn b\u1EA3n l\u1EDDi ch\xE0o \u0111\u1EC3 ch\u1ECDn k\u1ECBch b\u1EA3n gi\u1EEF ch\xE2n kh\xE1ch h\xE0ng nghe qu\xE1 30 gi\xE2y cao nh\u1EA5t."
        ],
        deliverable: "B\u1ED9 K\u1ECBch b\u1EA3n Outbound C\xE1 nh\xE2n h\xF3a theo 4 chi\u1EBFn d\u1ECBch v\xE0 Th\u01B0 vi\u1EC7n x\u1EED l\xFD ph\u1EA3n h\u1ED3i."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Chu\u1EA9n h\xF3a thao t\xE1c ghi nh\u1EADn (Disposition) & \u0111\xF3ng v\xF2ng x\u1EED l\xFD",
        intro: "B\u1EA3o \u0111\u1EA3m m\u1ECDi th\xF4ng tin thu th\u1EADp \u0111\u01B0\u1EE3c t\u1EEB kh\xE1ch h\xE0ng \u0111\u1EC1u \u0111\u01B0\u1EE3c chuy\u1EC3n h\xF3a th\xE0nh h\xE0nh \u0111\u1ED9ng kh\u1EAFc ph\u1EE5c.",
        tasks: [
          "X\xE2y d\u1EF1ng c\xE2y m\xE3 k\u1EBFt qu\u1EA3 cu\u1ED9c g\u1ECDi (Disposition Codes) chi ti\u1EBFt: K\u1EBFt n\u1ED1i th\xE0nh c\xF4ng, H\u1EB9n g\u1ECDi l\u1EA1i, L\xFD do ng\u1EEBng d\xF9ng, V\u01B0\u1EDBng m\u1EAFc k\u1EF9 thu\u1EADt.",
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng t\u1EF1 \u0111\u1ED9ng t\u1EA1o ticket h\u1ED7 tr\u1EE3 chuy\u1EC3n sang tuy\u1EBFn chuy\xEAn m\xF4n n\u1EBFu kh\xE1ch h\xE0ng ph\u1EA3n \xE1nh l\u1ED7i ngay trong cu\u1ED9c g\u1ECDi Outbound.",
          "T\u1EF1 \u0111\u1ED9ng g\u1EEDi tin nh\u1EAFn App/SMS/Zalo c\u1EA3m \u01A1n k\xE8m h\u01B0\u1EDBng d\u1EABn chi ti\u1EBFt ngay sau khi k\u1EBFt th\xFAc cu\u1ED9c g\u1ECDi Win-back.",
          "\u0110\u1ED3ng b\u1ED9 t\u1EE9c th\xEC tr\u1EA1ng th\xE1i \u0111\xE3 ch\u0103m s\xF3c sang h\u1EC7 th\u1ED1ng Marketing \u0111\u1EC3 tr\xE1nh g\u1EEDi tr\xF9ng th\xF4ng \u0111i\u1EC7p.",
          "Chu\u1EA9n h\xF3a m\u1EABu ghi ch\xFA ng\u1EAFn g\u1ECDn gi\xFAp Agent ho\xE0n t\u1EA5t Wrap-up d\u01B0\u1EDBi 15 gi\xE2y."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng m\xE3 Disposition Outbound v\xE0 Lu\u1ED3ng t\u1EF1 \u0111\u1ED9ng t\u1EA1o Ticket Follow-up tr\xEAn CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Hu\u1EA5n luy\u1EC7n k\u1EF9 n\u0103ng gi\u1ECDng n\xF3i, l\u1EAFng nghe & t\u1EA1o thi\u1EC7n c\u1EA3m",
        intro: "N\xE2ng cao b\u1EA3n l\u0129nh giao ti\u1EBFp ch\u1EE7 \u0111\u1ED9ng cho \u0111\u1ED9i ng\u0169 Agent chuy\xEAn tr\xE1ch Outbound Care.",
        tasks: [
          "\u0110\xE0o t\u1EA1o k\u1EF9 thu\u1EADt \u0111i\u1EC1u ch\u1EC9nh \xE2m l\u01B0\u1EE3ng, t\u1ED1c \u0111\u1ED9 n\xF3i, ng\u1EEF \u0111i\u1EC7u \u1EA5m \xE1p v\xE0 n\u1EE5 c\u01B0\u1EDDi qua gi\u1ECDng n\xF3i trong 5 gi\xE2y \u0111\u1EA7u.",
          "Hu\u1EA5n luy\u1EC7n k\u1EF9 n\u0103ng \u0111\u1EB7t c\xE2u h\u1ECFi m\u1EDF \u0111\u1EC3 kh\u01A1i g\u1EE3i l\xFD do th\u1EF1c s\u1EF1 khi\u1EBFn kh\xE1ch h\xE0ng \xEDt s\u1EED d\u1EE5ng d\u1ECBch v\u1EE5.",
          "Th\u1EF1c h\xE0nh \u0111\xF3ng vai (Role-play) c\xE1c ca kh\xE1ch h\xE0ng kh\xF3 t\xEDnh ho\u1EB7c \u0111ang c\xF3 tr\u1EA3i nghi\u1EC7m kh\xF4ng h\xE0i l\xF2ng tr\u01B0\u1EDBc \u0111\xF3.",
          "Thi\u1EBFt l\u1EADp ti\xEAu ch\xED ch\u1EA5m \u0111i\u1EC3m QA ri\xEAng cho Outbound: t\u1EADp trung v\xE0o s\u1EF1 t\xF4n tr\u1ECDng, th\u1EA5u c\u1EA3m v\xE0 gi\u1EA3i quy\u1EBFt g\u1ED1c r\u1EC5 v\u1EA5n \u0111\u1EC1.",
          "T\u1ED5 ch\u1EE9c nghe l\u1EA1i c\xE1c cu\u1ED9c g\u1ECDi th\xE0nh c\xF4ng xu\u1EA5t s\u1EAFc m\u1ED7i tu\u1EA7n \u0111\u1EC3 nh\xE2n r\u1ED9ng b\xED quy\u1EBFt giao ti\u1EBFp."
        ],
        deliverable: "Ch\u01B0\u01A1ng tr\xECnh \u0111\xE0o t\u1EA1o K\u1EF9 n\u0103ng Outbound Care v\xE0 B\u1ED9 ti\xEAu ch\xED QA chuy\xEAn bi\u1EC7t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Gi\xE1m s\xE1t chi\u1EBFn d\u1ECBch th\u1EDDi gian th\u1EF1c & t\u1ED1i \u01B0u khung gi\u1EDD v\xE0ng",
        intro: "\u0110i\u1EC1u h\xE0nh linh ho\u1EA1t nh\u1ECBp \u0111\u1ED9 quay s\u1ED1 v\xE0 ph\xE2n b\u1ED5 nh\xE2n s\u1EF1 theo t\u1EF7 l\u1EC7 b\u1EAFt m\xE1y th\u1EF1c t\u1EBF t\u1EEBng gi\u1EDD.",
        tasks: [
          "Theo d\xF5i tr\u1EF1c ti\u1EBFp tr\xEAn Campaign Dashboard c\xE1c ch\u1EC9 s\u1ED1 Pacing, Contact Rate, Talk Time v\xE0 Conversion/Reactivation Rate.",
          "Ph\xE2n t\xEDch d\u1EEF li\u1EC7u t\u1EF7 l\u1EC7 nh\u1EA5c m\xE1y theo t\u1EEBng khung gi\u1EDD trong ng\xE0y (9h\u201311h, 14h\u201317h, 18h\u201320h) \u0111\u1EC3 d\u1ED3n danh s\xE1ch g\u1ECDi v\xE0o gi\u1EDD v\xE0ng.",
          "\u0110i\u1EC1u ch\u1EC9nh t\u1ED1c \u0111\u1ED9 quay s\u1ED1 (Dialing Ratio) linh ho\u1EA1t theo s\u1ED1 l\u01B0\u1EE3ng Agent s\u1EB5n s\xE0ng tr\xEAn ca tr\u1EF1c.",
          "Ki\u1EC3m so\xE1t t\u1EF7 l\u1EC7 cu\u1ED9c g\u1ECDi ng\u1EAFn b\u1EA5t th\u01B0\u1EDDng (<15 gi\xE2y) \u0111\u1EC3 ph\xE1t hi\u1EC7n k\u1ECBp th\u1EDDi danh s\xE1ch l\u1ED7i ho\u1EB7c k\u1ECBch b\u1EA3n m\u1EDF \u0111\u1EA7u ch\u01B0a \u1ED5n.",
          "Ph\u1ED1i h\u1EE3p linh ho\u1EA1t nh\xE2n s\u1EF1 Outbound h\u1ED7 tr\u1EE3 ng\u01B0\u1EE3c l\u1EA1i Inbound khi t\u1ED5ng \u0111\xE0i g\u1ECDi \u0111\u1EBFn t\u0103ng \u0111\u1ED9t bi\u1EBFn."
        ],
        deliverable: "Dashboard \u0111i\u1EC1u h\xE0nh chi\u1EBFn d\u1ECBch Outbound realtime v\xE0 L\u1ECBch ph\xE2n b\u1ED5 g\u1ECDi theo khung gi\u1EDD v\xE0ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng t\u1EF7 l\u1EC7 t\xE1i k\xEDch ho\u1EA1t & b\xE1o c\xE1o Insight th\u1ECB tr\u01B0\u1EDDng",
        intro: "Ch\u1EE9ng minh gi\xE1 tr\u1ECB kinh doanh c\u1EE7a ho\u1EA1t \u0111\u1ED9ng Outbound v\xE0 \u0111\xF3ng g\xF3p ti\u1EBFng n\xF3i kh\xE1ch h\xE0ng cho kh\u1ED1i S\u1EA3n ph\u1EA9m.",
        tasks: [
          "Theo d\xF5i nh\xF3m kh\xE1ch h\xE0ng \u0111\u01B0\u1EE3c g\u1ECDi (Test Group) so v\u1EDBi nh\xF3m kh\xF4ng g\u1ECDi (Control Group) sau 14 v\xE0 30 ng\xE0y \u0111\u1EC3 \u0111o l\u01B0\u1EDDng m\u1EE9c t\u0103ng giao d\u1ECBch th\u1EF1c ch\u1EA5t.",
          "T\u1ED5ng h\u1EE3p b\xE1o c\xE1o Top 10 l\xFD do kh\xE1ch h\xE0ng ng\u1EEBng s\u1EED d\u1EE5ng ho\u1EB7c kh\xF4ng h\xE0i l\xF2ng g\u1EEDi v\u1EC1 Product & Marketing.",
          "\u0110\u1EC1 xu\u1EA5t \u0111i\u1EC1u ch\u1EC9nh \u01B0u \u0111\xE3i khuy\u1EBFn kh\xEDch (Voucher/\u01AFu \u0111\xE3i ph\xED) cho c\xE1c chi\u1EBFn d\u1ECBch Win-back d\u1EF1a tr\xEAn ph\xE2n t\xEDch hi\u1EC7u qu\u1EA3 chi ph\xED.",
          "T\xEDnh to\xE1n ROI chi\u1EBFn d\u1ECBch (gi\xE1 tr\u1ECB giao d\u1ECBch quay l\u1EA1i so v\u1EDBi chi ph\xED nh\xE2n s\u1EF1 \u2013 c\u01B0\u1EDBc g\u1ECDi).",
          "\u0110\u1ECBnh k\u1EF3 \u0111\xF3ng/m\u1EDF v\xE0 l\xE0m m\u1EDBi k\u1ECBch b\u1EA3n theo chu k\u1EF3 m\u1ED7i th\xE1ng \u0111\u1EC3 tr\xE1nh l\u1EB7p l\u1EA1i nh\xE0m ch\xE1n."
        ],
        deliverable: "B\xE1o c\xE1o hi\u1EC7u qu\u1EA3 Win-back (Test vs Control ROI) v\xE0 B\xE1o c\xE1o Insight l\xFD do r\u1EDDi b\u1ECF."
      }
    ],
    methodology: {
      intro: "C\xE1c chi\u1EBFn d\u1ECBch Outbound \u0111\u01B0\u1EE3c v\u1EADn h\xE0nh theo v\xF2ng l\u1EB7p Data-Driven Engagement: Ph\xE2n t\u1EADp \u0111\xFAng ng\u01B0\u1EDDi \u2013 Ch\u1ECDn \u0111\xFAng gi\u1EDD \u2013 N\xF3i \u0111\xFAng nhu c\u1EA7u \u2013 \u0110o \u0111\xFAng gi\xE1 tr\u1ECB.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ph\xE2n t\u1EADp & L\xE0m s\u1EA1ch", desc: "L\u1ECDc t\u1EADp h\xE0nh vi m\u1EE5c ti\xEAu, \xE1p d\u1EE5ng quy t\u1EAFc DNC v\xE0 chia nh\xF3m \u01B0u ti\xEAn." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "C\u1EA5u h\xECnh Auto-Dialer", desc: "Thi\u1EBFt l\u1EADp Predictive/Preview Dialer, Voice Brandname v\xE0 lu\u1EADt th\u1EED g\u1ECDi l\u1EA1i." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "K\u1ECBch b\u1EA3n & \u0110\xE0o t\u1EA1o", desc: "Ho\xE0n thi\u1EC7n k\u1ECBch b\u1EA3n m\u1EDF \u0111\u1EA7u tinh t\u1EBF, \u0111\xE0o t\u1EA1o k\u1EF9 n\u0103ng v\xE0 test A/B gi\u1ECDng \u0111i\u1EC7u." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "\u0110i\u1EC1u h\xE0nh Chi\u1EBFn d\u1ECBch", desc: "Theo d\xF5i Pacing realtime, t\u1ED1i \u01B0u khung gi\u1EDD v\xE0ng v\xE0 x\u1EED l\xFD t\u1EE9c th\xEC ph\u1EA3n \xE1nh." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "\u0110o l\u01B0\u1EDDng Test/Control", desc: "\u0110\xE1nh gi\xE1 t\u1EF7 l\u1EC7 t\xE1i k\xEDch ho\u1EA1t 30 ng\xE0y, t\xEDnh ROI v\xE0 tr\xEDch xu\u1EA5t Insight c\u1EA3i ti\u1EBFn." }
      ],
      outro: "M\u1ECDi chi\u1EBFn d\u1ECBch m\u1EDBi \u0111\u1EC1u ch\u1EA1y th\u1EED nghi\u1EC7m m\u1EABu 500\u20131,000 kh\xE1ch h\xE0ng trong 48 gi\u1EDD \u0111\u1EA7u \u0111\u1EC3 tinh ch\u1EC9nh k\u1ECBch b\u1EA3n tr\u01B0\u1EDBc khi m\u1EDF r\u1ED9ng to\xE0n t\u1EADp."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 chi\u1EBFn d\u1ECBch Outbound \u0111\u01B0\u1EE3c \u0111o \u0111\u1ED3ng th\u1EDDi b\u1EB1ng n\u0103ng su\u1EA5t k\u1EBFt n\u1ED1i, \u0111\u1ED9 h\xE0i l\xF2ng cu\u1ED9c g\u1ECDi v\xE0 t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n th\u1EF1c t\u1EBF.",
      table: [
        { category: "N\u0103ng su\u1EA5t K\u1EBFt n\u1ED1i/Ng\xE0y", indicators: "165 cu\u1ED9c k\u1EBFt n\u1ED1i th\xE0nh c\xF4ng/Agent/ng\xE0y (t\u0103ng >120% so v\u1EDBi quay tay)" },
        { category: "T\u1EF7 l\u1EC7 K\u1EBFt n\u1ED1i (Contact Rate)", indicators: "\u0110\u1EA1t 88.5% tr\xEAn t\u1EADp d\u1EEF li\u1EC7u h\u1EE3p l\u1EC7 nh\u1EDD Brandname & gi\u1EDD v\xE0ng" },
        { category: "T\u1EF7 l\u1EC7 T\xE1i k\xEDch ho\u1EA1t", indicators: "18% ng\u01B0\u1EDDi d\xF9ng ng\u1EEBng ho\u1EA1t \u0111\u1ED9ng quay l\u1EA1i s\u1EED d\u1EE5ng sau ch\u0103m s\xF3c" },
        { category: "Th\u1EDDi gian Ch\u1EBFt gi\u1EEFa Cu\u1ED9c", indicators: "< 5 gi\xE2y nh\u1EDD t\u1ED1i \u01B0u nh\u1ECBp \u0111\u1ED9 Predictive Dialer" },
        { category: "Ch\u1EA5t l\u01B0\u1EE3ng & Thi\u1EC7n c\u1EA3m", indicators: "QA Score Outbound \u2265 94%, t\u1EF7 l\u1EC7 ph\xE0n n\xE0n l\xE0m phi\u1EC1n < 0.3%" },
        { category: "T\u1EF7 l\u1EC7 R\u1EDBt Cu\u1ED9c (Abandon)", indicators: "< 1.5% nh\u1EDD ki\u1EC3m so\xE1t ch\u1EB7t thu\u1EADt to\xE1n ph\xE2n t\u1EA3i Dialer" },
        { category: "Tu\xE2n th\u1EE7 DNC & T\u1EA7n su\u1EA5t", indicators: "100% tu\xE2n th\u1EE7 danh s\xE1ch t\u1EEB ch\u1ED1i v\xE0 gi\u1EDBi h\u1EA1n s\u1ED1 l\u1EA7n g\u1ECDi l\u1EA1i" }
      ],
      outro: "S\u1ED1 li\u1EC7u \u0111\u01B0\u1EE3c \u0111\u1ED1i chi\u1EBFu gi\u1EEFa h\u1EC7 th\u1ED1ng t\u1ED5ng \u0111\xE0i Dialer v\xE0 d\u1EEF li\u1EC7u giao d\u1ECBch th\u1EF1c t\u1EBF c\u1EE7a nh\xF3m \u0111\u1ED1i ch\u1EE9ng sau 30 ng\xE0y."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Chi\u1EBFn d\u1ECBch Ch\u0103m s\xF3c Ch\u1EE7 \u0111\u1ED9ng ch\u1ECBu tr\xE1ch nhi\u1EC7m t\u1EEB chi\u1EBFn l\u01B0\u1EE3c t\u1EADp kh\xE1ch h\xE0ng \u0111\u1EBFn v\u1EADn h\xE0nh ph\xF2ng g\u1ECDi, tr\u1ECDng tr\xE1ch g\u1ED3m:",
      items: [
        { role: "Ho\u1EA1ch \u0111\u1ECBnh chi\u1EBFn d\u1ECBch", desc: "X\xE1c \u0111\u1ECBnh m\u1EE5c ti\xEAu, th\xF4ng \u0111i\u1EC7p, ng\xE2n s\xE1ch \u01B0u \u0111\xE3i v\xE0 \u0111\u1ED1i t\u01B0\u1EE3ng kh\xE1ch h\xE0ng cho t\u1EEBng \u0111\u1EE3t g\u1ECDi." },
        { role: "Qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u", desc: "Ph\u1ED1i h\u1EE3p Data Team l\xE0m s\u1EA1ch d\u1EEF li\u1EC7u, ph\xE2n kh\xFAc h\xE0nh vi v\xE0 b\u1EA3o \u0111\u1EA3m tu\xE2n th\u1EE7 tuy\u1EC7t \u0111\u1ED1i DNC." },
        { role: "T\u1ED1i \u01B0u c\xF4ng ngh\u1EC7", desc: "C\u1EA5u h\xECnh th\xF4ng s\u1ED1 Predictive Dialer, Voice Brandname v\xE0 quy t\u1EAFc \u0111\u1ED3ng b\u1ED9 CRM." },
        { role: "Thi\u1EBFt k\u1EBF k\u1ECBch b\u1EA3n", desc: "Bi\xEAn so\u1EA1n k\u1ECBch b\u1EA3n giao ti\u1EBFp tinh t\u1EBF, gi\xE0u t\xEDnh h\u1ED7 tr\u1EE3 v\xE0 t\u1ED5 ch\u1EE9c test A/B n\xE2ng t\u1EF7 l\u1EC7 b\u1EAFt m\xE1y." },
        { role: "\u0110i\u1EC1u h\xE0nh ca g\u1ECDi", desc: "Gi\xE1m s\xE1t nh\u1ECBp \u0111\u1ED9 Pacing theo gi\u1EDD, c\xE2n \u0111\u1ED1i gi\u1EDD v\xE0ng v\xE0 \u0111i\u1EC1u ph\u1ED1i linh ho\u1EA1t nh\xE2n s\u1EF1." },
        { role: "Hu\u1EA5n luy\u1EC7n \u0111\u1ED9i ng\u0169", desc: "Coaching gi\u1ECDng n\xF3i, k\u1EF9 n\u0103ng x\u1EED l\xFD t\u1EEB ch\u1ED1i v\xE0 truy\u1EC1n c\u1EA3m h\u1EE9ng ph\u1EE5ng s\u1EF1 cho Agent Outbound." },
        { role: "\u0110o l\u01B0\u1EDDng ROI", desc: "Ph\xE2n t\xEDch k\u1EBFt qu\u1EA3 Test vs. Control v\xE0 chuy\u1EC3n h\xF3a l\xFD do r\u1EDDi b\u1ECF th\xE0nh ki\u1EBFn ngh\u1ECB c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m." }
      ]
    },
    expectedOutcomes: {
      intro: "Ho\u1EA1t \u0111\u1ED9ng Outbound Care b\xE0i b\u1EA3n mang l\u1EA1i ngu\u1ED3n gi\xE1 tr\u1ECB ch\u1EE7 \u0111\u1ED9ng r\xF5 r\u1EC7t cho c\u1EA3 kh\xE1ch h\xE0ng v\xE0 doanh nghi\u1EC7p:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "H\xECnh th\xE0nh \u0111\u1ED9i ng\u0169 Outbound chuy\xEAn nghi\u1EC7p t\xE1ch b\u1EA1ch t\u01B0 duy b\xE1n h\xE0ng x\xF4 b\u1ED3 v\u1EDBi ch\u0103m s\xF3c gi\u1EEF ch\xE2n." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "\u0110\u1EA1t 165 cu\u1ED9c k\u1EBFt n\u1ED1i/Agent/ng\xE0y v\xE0 t\u1EF7 l\u1EC7 b\u1EAFt m\xE1y 88.5% m\xE0 kh\xF4ng ph\xE1t sinh th\xEAm nh\xE2n s\u1EF1." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent t\u1EF1 tin giao ti\u1EBFp ch\u1EE7 \u0111\u1ED9ng, kh\xF4ng c\xF2n t\xE2m l\xFD e ng\u1EA1i b\u1ECB kh\xE1ch h\xE0ng t\u1EEB ch\u1ED1i n\u1EB7ng n\u1EC1." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Predictive Dialer v\xE0 Brandname k\u1EBFt h\u1EE3p CRM t\u1EA1o th\xE0nh c\u1ED7 m\xE1y ti\u1EBFp c\u1EADn th\xF4ng minh kh\xF4ng tr\xF9ng l\u1EB7p." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "C\u1EA3m nh\u1EADn \u0111\u01B0\u1EE3c s\u1EF1 quan t\xE2m k\u1ECBp th\u1EDDi, \u0111\u01B0\u1EE3c th\xE1o g\u1EE1 v\u01B0\u1EDBng m\u1EAFc \xE2m th\u1EA7m tr\u01B0\u1EDBc khi b\u1ECF cu\u1ED9c." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "T\xE1i k\xEDch ho\u1EA1t 18% ng\u01B0\u1EDDi d\xF9ng ng\u1EE7 \u0111\xF4ng, b\u1EA3o v\u1EC7 doanh thu hi\u1EC7n h\u1EEFu v\u1EDBi chi ph\xED th\u1EA5p h\u01A1n nhi\u1EC1u so v\u1EDBi t\xECm kh\xE1ch m\u1EDBi." }
      ],
      outro: "M\xF4 h\xECnh \u0111i\u1EC1u h\xE0nh Outbound chu\u1EA9n m\u1EF1c ti\u1EBFp t\u1EE5c \u0111\u01B0\u1EE3c nh\xE2n r\u1ED9ng cho c\xE1c chi\u1EBFn d\u1ECBch ch\u0103m s\xF3c kh\xE1ch h\xE0ng \u0111\u1ECBnh k\u1EF3 h\xE0ng qu\xFD."
    },
    philosophy: {
      paragraphs: [
        "S\u1EF1 kh\xE1c bi\u1EC7t gi\u1EEFa m\u1ED9t cu\u1ED9c g\u1ECDi l\xE0m phi\u1EC1n v\xE0 m\u1ED9t cu\u1ED9c g\u1ECDi ch\u0103m s\xF3c n\u1EB1m \u1EDF hai ch\u1EEF: L\xFD do v\xE0 Th\u1EA5u c\u1EA3m. Khi b\u1EA1n g\u1ECDi ra v\u1EDBi m\u1ED9t l\xFD do ch\xEDnh \u0111\xE1ng xu\u1EA5t ph\xE1t t\u1EEB tr\u1EA3i nghi\u1EC7m th\u1EF1c c\u1EE7a kh\xE1ch h\xE0ng v\xE0 th\xE1i \u0111\u1ED9 l\u1EAFng nghe ch\xE2n th\xE0nh, c\xE1nh c\u1EEDa \u0111\u1ED1i tho\u1EA1i s\u1EBD t\u1EF1 \u0111\u1ED9ng m\u1EDF ra.",
        "C\xF4ng ngh\u1EC7 Auto-Dialer gi\xFAp gi\u1EA3i ph\xF3ng \u0111\xF4i tay kh\u1ECFi vi\u1EC7c b\u1EA5m s\u1ED1 c\u01A1 h\u1ECDc, nh\u01B0ng ch\xEDnh s\u1EF1 tinh t\u1EBF trong k\u1ECBch b\u1EA3n v\xE0 \xE2m s\u1EAFc gi\u1ECDng n\xF3i c\u1EE7a con ng\u01B0\u1EDDi m\u1EDBi quy\u1EBFt \u0111\u1ECBnh kh\xE1ch h\xE0ng c\xF3 mu\u1ED1n \u1EDF l\u1EA1i v\u1EDBi th\u01B0\u01A1ng hi\u1EC7u th\xEAm nhi\u1EC1u n\u0103m n\u1EEFa hay kh\xF4ng.",
        "Ch\u1EE7 \u0111\u1ED9ng ch\u1EA1m t\u1EDBi kh\xE1ch h\xE0ng tr\u01B0\u1EDBc khi h\u1ECD k\u1ECBp im l\u1EB7ng r\u1EDDi \u0111i ch\xEDnh l\xE0 \u0111\u1EC9nh cao c\u1EE7a ngh\u1EC7 thu\u1EADt gi\u1EEF ch\xE2n."
      ],
      coreMessage: "Ch\u1EE7 \u0111\u1ED9ng k\u1EBFt n\u1ED1i, th\u1EA5u hi\u1EC3u nhu c\u1EA7u, gia t\u0103ng g\u1EAFn k\u1EBFt."
    }
  },
  p2_5: {
    subtitleEn: "360\xB0 BPO Quality Governance & Outsourcing Performance Management",
    tagline: "Chu\u1EA9n h\xF3a \u0111\u1ED1i t\xE1c \u2013 Hi\u1EC7u chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng \u2013 Minh b\u1EA1ch d\u1EEF li\u1EC7u \u2013 \u0110\u1ED3ng nh\u1EA5t tr\u1EA3i nghi\u1EC7m 5 sao.",
    overview: [
      "Qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng v\xE0 hi\u1EC7u qu\u1EA3 \u0111\u1ED1i t\xE1c BPO l\xE0 d\u1EF1 \xE1n thi\u1EBFt l\u1EADp khung \u0111i\u1EC1u h\xE0nh to\xE0n di\u1EC7n cho c\xE1c \u0111\u01A1n v\u1ECB thu\xEA ngo\xE0i v\u1EADn h\xE0nh CSKH, b\u1EA3o \u0111\u1EA3m kh\xE1ch h\xE0ng nh\u1EADn \u0111\u01B0\u1EE3c ch\u1EA5t l\u01B0\u1EE3ng ph\u1EE5c v\u1EE5 \u0111\u1ED3ng nh\u1EA5t b\u1EA5t k\u1EC3 y\xEAu c\u1EA7u \u0111\u01B0\u1EE3c ti\u1EBFp nh\u1EADn b\u1EDFi nh\xE2n vi\xEAn n\u1ED9i b\u1ED9 hay \u0111\u1ED1i t\xE1c b\xEAn ngo\xE0i.",
      "Thay v\xEC giao kho\xE1n ch\u1EC9 s\u1ED1 m\u1ED9t chi\u1EC1u r\u1ED3i x\u1EED l\xFD b\u1ECB \u0111\u1ED9ng khi ph\xE1t sinh khi\u1EBFu n\u1EA1i, d\u1EF1 \xE1n tri\u1EC3n khai m\xF4 h\xECnh qu\u1EA3n tr\u1ECB BPO 360\xB0: chu\u1EA9n h\xF3a b\u1ED9 KPI/SLA \u0111\u1EA7u v\xE0o, t\u1ED5 ch\u1EE9c hi\u1EC7u chu\u1EA9n ch\u1EA5m \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng ch\xE9o (Calibration) h\u1EB1ng tu\u1EA7n v\xE0 t\xEDch h\u1EE3p d\u1EEF li\u1EC7u gi\xE1m s\xE1t \u0111\u1ED1i t\xE1c v\u1EC1 chung m\u1ED9t Dashboard trung t\xE2m.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB \u0110\u1ED1i t\xE1c Thu\xEA ngo\xE0i (BPO), tr\u1ECDng t\xE2m l\xE0 x\xE2y d\u1EF1ng m\u1ED1i quan h\u1EC7 v\u1EEBa k\u1EF7 lu\u1EADt v\u1EEBa \u0111\u1ED3ng h\xE0nh chuy\u1EC3n giao n\u0103ng l\u1EF1c, gi\xFAp n\xE2ng t\u1EF7 l\u1EC7 tu\xE2n th\u1EE7 ch\u1EA5t l\u01B0\u1EE3ng c\u1EE7a \u0111\u1ED1i t\xE1c l\xEAn >92% v\xE0 r\xFAt ng\u1EAFn 25% th\u1EDDi gian ph\u1ED1i h\u1EE3p x\u1EED l\xFD khi\u1EBFu n\u1EA1i li\xEAn quan \u0111\u1EBFn BPO."
    ],
    context: {
      intro: "Khi doanh nghi\u1EC7p m\u1EDF r\u1ED9ng quy m\xF4 th\xF4ng qua h\u1EE3p t\xE1c nhi\u1EC1u \u0111\u1ED1i t\xE1c thu\xEA ngo\xE0i (BPO), c\xF4ng t\xE1c qu\u1EA3n tr\u1ECB th\u01B0\u1EDDng \u0111\u1ED1i m\u1EB7t v\u1EDBi 7 v\u1EA5n \u0111\u1EC1 nh\u1EE9c nh\u1ED1i:",
      challenges: [
        "Ch\u1EA5t l\u01B0\u1EE3ng ph\u1EE5c v\u1EE5 c\u1EE7a nh\xE2n s\u1EF1 BPO ch\xEAnh l\u1EC7ch r\xF5 r\u1EC7t so v\u1EDBi \u0111\u1ED9i ng\u0169 n\u1ED9i b\u1ED9 do kh\xE1c bi\u1EC7t v\u1EC1 gi\xE1o tr\xECnh \u0111\xE0o t\u1EA1o v\xE0 v\u0103n h\xF3a ph\u1EE5c v\u1EE5.",
        "QA n\u1ED9i b\u1ED9 v\xE0 QA \u0111\u1ED1i t\xE1c ch\u1EA5m \u0111i\u1EC3m kh\xF4ng \u0111\u1ED3ng nh\u1EA5t: c\xF9ng m\u1ED9t cu\u1ED9c g\u1ECDi nh\u01B0ng BPO ch\u1EA5m 95 \u0111i\u1EC3m trong khi n\u1ED9i b\u1ED9 ch\u1EC9 ch\u1EA5m 78 \u0111i\u1EC3m.",
        "B\xE1o c\xE1o hi\u1EC7u su\u1EA5t do \u0111\u1ED1i t\xE1c t\u1EF1 t\u1ED5ng h\u1EE3p g\u1EEDi v\u1EC1 c\xF3 \u0111\u1ED9 tr\u1EC5, thi\u1EBFu t\xEDnh minh b\u1EA1ch v\xE0 kh\xF3 ki\u1EC3m ch\u1EE9ng d\u1EEF li\u1EC7u g\u1ED1c.",
        "Khi ph\xE1t sinh s\u1EF1 c\u1ED1 ch\xEDnh s\xE1ch ho\u1EB7c khi\u1EBFu n\u1EA1i t\u1EEB kh\xE1ch h\xE0ng v\u1EC1 th\xE1i \u0111\u1ED9 BPO, th\u1EDDi gian ph\u1ED1i h\u1EE3p x\xE1c minh v\xE0 kh\u1EAFc ph\u1EE5c k\xE9o d\xE0i.",
        "T\u1EF7 l\u1EC7 bi\u1EBFn \u0111\u1ED9ng nh\xE2n s\u1EF1 (Attrition) t\u1EA1i c\xE1c site BPO cao d\u1EABn \u0111\u1EBFn ch\u1EA5t l\u01B0\u1EE3ng t\u1EE5t d\u1ED1c li\xEAn t\u1EE5c n\u1EBFu thi\u1EBFu chu\u1EA9n s\xE1t h\u1EA1ch \u0111\u1EA7u ra.",
        "C\u01A1 ch\u1EBF t\xEDnh ph\xED h\u1EE3p \u0111\u1ED3ng ch\u01B0a g\u1EAFn ch\u1EB7t v\u1EDBi k\u1EBFt qu\u1EA3 tr\u1EA3i nghi\u1EC7m (CSAT/FCR) khi\u1EBFn \u0111\u1ED1i t\xE1c ch\u1EC9 t\u1EADp trung ch\u1EA1y s\u1ED1 l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi.",
        "Thi\u1EBFu k\xEAnh giao ti\u1EBFp v\u1EADn h\xE0nh h\xE0ng ng\xE0y gi\u1EEFa Gi\xE1m s\xE1t vi\xEAn n\u1ED9i b\u1ED9 v\xE0 Qu\u1EA3n l\xFD v\u1EADn h\xE0nh t\u1EA1i site \u0111\u1ED1i t\xE1c."
      ],
      challengeTitles: [
        "L\u1EC7ch chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng",
        "V\xEAnh \u0111i\u1EC3m QA ch\xE9o",
        "S\u1ED1 li\u1EC7u thi\u1EBFu minh b\u1EA1ch",
        "Ph\u1ED1i h\u1EE3p s\u1EF1 c\u1ED1 ch\u1EADm",
        "Bi\u1EBFn \u0111\u1ED9ng nh\xE2n s\u1EF1 BPO",
        "H\u1EE3p \u0111\u1ED3ng l\u1EC7ch \u0111\u1ED9ng l\u1EF1c",
        "Thi\u1EBFu nh\u1ECBp v\u1EADn h\xE0nh"
      ],
      conclusion: "C\u1EA7n thi\u1EBFt l\u1EADp Khung Qu\u1EA3n tr\u1ECB BPO 360\xB0 \u0111\u1EB7t \u0111\u1ED1i t\xE1c tr\xEAn c\xF9ng m\u1ED9t h\u1EC7 quy chi\u1EBFu ti\xEAu chu\u1EA9n, c\xF9ng n\u1EC1n t\u1EA3ng d\u1EEF li\u1EC7u th\u1EDDi gian th\u1EF1c v\xE0 quy tr\xECnh Calibration k\u1EF7 lu\u1EADt."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu \u0111\u1ED3ng nh\u1EA5t ch\u1EA5t l\u01B0\u1EE3ng",
        items: [
          "\u0110\u01B0a 100% \u0111\u1ED1i t\xE1c BPO \xE1p d\u1EE5ng chung b\u1ED9 ti\xEAu ch\xED \u0111\xE1nh gi\xE1 TQA, quy tr\xECnh Visual SOP v\xE0 k\u1EF3 s\xE1t h\u1EA1ch c\u1EA5p ch\u1EE9ng ch\u1EC9 nh\u01B0 nh\xE2n vi\xEAn n\u1ED9i b\u1ED9.",
          "N\xE2ng t\u1EF7 l\u1EC7 tu\xE2n th\u1EE7 ch\u1EA5t l\u01B0\u1EE3ng c\u1EE7a \u0111\u1ED1i t\xE1c \u0111\u1EA1t \u2265 92% v\xE0 duy tr\xEC CSAT t\u01B0\u01A1ng \u0111\u01B0\u01A1ng \u0111\u1ED9i ng\u0169 in-house.",
          "Gi\u1EA3m \u0111\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m ch\xE9o gi\u1EEFa QA n\u1ED9i b\u1ED9 v\xE0 QA \u0111\u1ED1i t\xE1c xu\u1ED1ng d\u01B0\u1EDBi 3%."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu minh b\u1EA1ch & ph\u1ED1i h\u1EE3p",
        items: [
          "T\xEDch h\u1EE3p 100% lu\u1ED3ng d\u1EEF li\u1EC7u cu\u1ED9c g\u1ECDi, ticket v\xE0 ch\u1EA5m c\xF4ng ca tr\u1EF1c c\u1EE7a BPO v\xE0o h\u1EC7 th\u1ED1ng Dashboard t\u1EADp trung c\u1EE7a doanh nghi\u1EC7p.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh giao ban, leo thang s\u1EF1 c\u1ED1 v\xE0 ph\u1EA3n h\u1ED3i kh\u1EAFc ph\u1EE5c (CAPA) r\xFAt ng\u1EAFn 25% th\u1EDDi gian x\u1EED l\xFD khi\u1EBFu n\u1EA1i BPO.",
          "Ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD k\u1EF7 lu\u1EADt b\u1EA3o m\u1EADt th\xF4ng tin kh\xE1ch h\xE0ng t\u1EA1i to\xE0n b\u1ED9 c\xE1c \u0111\u1EA7u c\u1EA7u thu\xEA ngo\xE0i."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu hi\u1EC7u qu\u1EA3 chi ph\xED & \u0111\u1ED1i t\xE1c",
        items: [
          "T\xE1i c\u1EA5u tr\xFAc c\u01A1 ch\u1EBF thanh to\xE1n g\u1EAFn v\u1EDBi Bonus/Malus theo SLA, QA v\xE0 CSAT th\u1EF1c t\u1EBF \u0111\u1EA1t \u0111\u01B0\u1EE3c.",
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF x\u1EBFp h\u1EA1ng c\u1EA1nh tranh l\xE0nh m\u1EA1nh (Vendor Scorecard) gi\u1EEFa c\xE1c \u0111\u1ED1i t\xE1c BPO.",
          "Chu\u1EA9n h\xF3a n\u0103ng l\u1EF1c t\u1EF1 qu\u1EA3n l\xFD v\xE0 \u0111\xE0o t\u1EA1o ngu\u1ED3n (Train-the-Trainer) ngay t\u1EA1i \u0111\u01A1n v\u1ECB \u0111\u1ED1i t\xE1c."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt l\u1EADp khung h\u1EE3p \u0111\u1ED3ng SLA/KPI & Vendor Scorecard",
        intro: "X\xE2y d\u1EF1ng lu\u1EADt ch\u01A1i c\xF4ng b\u1EB1ng, r\xF5 r\xE0ng v\u1EC1 ti\xEAu chu\u1EA9n v\u1EADn h\xE0nh v\xE0 c\u01A1 ch\u1EBF th\u01B0\u1EDFng ph\u1EA1t th\u01B0\u01A1ng m\u1EA1i.",
        tasks: [
          "R\xE0 so\xE1t h\u1EE3p \u0111\u1ED3ng thu\xEA ngo\xE0i hi\u1EC7n h\u1EEFu v\xE0 b\u1ED5 sung Ph\u1EE5 l\u1EE5c SLA/KPI chi ti\u1EBFt g\u1EAFn v\u1EDBi CSAT, QA, FCR v\xE0 \u0111\u1ED9 tu\xE2n th\u1EE7 l\u1ECBch tr\u1EF1c.",
          "Thi\u1EBFt k\u1EBF B\u1EA3ng \u0111i\u1EC3m \u0110\u1ED1i t\xE1c (Vendor Scorecard) t\u1ED5ng h\u1EE3p h\xE0ng th\xE1ng theo 4 nh\xF3m tr\u1ECDng s\u1ED1: Ch\u1EA5t l\u01B0\u1EE3ng \u2013 T\u1ED1c \u0111\u1ED9 \u2013 Tu\xE2n th\u1EE7 \u2013 Nh\xE2n s\u1EF1.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF \u0111i\u1EC1u ch\u1EC9nh ph\xE2n b\u1ED5 s\u1EA3n l\u01B0\u1EE3ng (Volume Allocation) \u01B0u ti\xEAn cho \u0111\u1ED1i t\xE1c \u0111\u1EA1t \u0111i\u1EC3m Scorecard cao nh\u1EA5t.",
          "Quy \u0111\u1ECBnh r\xF5 khung ch\u1EBF t\xE0i \u0111\u1ED1i v\u1EDBi c\xE1c l\u1ED7i vi ph\u1EA1m nghi\xEAm tr\u1ECDng v\u1EC1 b\u1EA3o m\u1EADt d\u1EEF li\u1EC7u (Zero Tolerance) ho\u1EB7c gian l\u1EADn ch\u1EC9 s\u1ED1.",
          "Th\u1ED1ng nh\u1EA5t ng\u01B0\u1EE1ng bi\u1EBFn \u0111\u1ED9ng nh\xE2n s\u1EF1 t\u1ED1i \u0111a v\xE0 cam k\u1EBFt th\u1EDDi gian b\xF9 \u0111\u1EAFp \u0111\u1ECBnh bi\xEAn khi nh\xE2n s\u1EF1 BPO ngh\u1EC9 vi\u1EC7c."
        ],
        deliverable: "Khung SLA/KPI Ph\u1EE5 l\u1EE5c H\u1EE3p \u0111\u1ED3ng BPO v\xE0 B\u1EA3ng \u0111i\u1EC3m \u0110\xE1nh gi\xE1 \u0110\u1ED1i t\xE1c (Vendor Scorecard)."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "\u0110\u1ED3ng b\u1ED9 h\u1EA1 t\u1EA7ng c\xF4ng ngh\u1EC7 & d\u1EEF li\u1EC7u gi\xE1m s\xE1t t\u1EADp trung",
        intro: "B\u1EA3o \u0111\u1EA3m to\xE0n b\u1ED9 t\u01B0\u01A1ng t\xE1c c\u1EE7a \u0111\u1ED1i t\xE1c ch\u1EA1y tr\xEAn h\u1EA1 t\u1EA7ng ki\u1EC3m so\xE1t c\u1EE7a doanh nghi\u1EC7p \u0111\u1EC3 minh b\u1EA1ch s\u1ED1 li\u1EC7u.",
        tasks: [
          "C\u1EA5p quy\u1EC1n truy c\u1EADp ph\xE2n t\u1EA7ng cho nh\xE2n s\u1EF1 BPO thao t\xE1c tr\u1EF1c ti\u1EBFp tr\xEAn h\u1EC7 th\u1ED1ng CRM, t\u1ED5ng \u0111\xE0i v\xE0 Knowledge Base c\u1EE7a doanh nghi\u1EC7p.",
          "Thi\u1EBFt l\u1EADp ph\xE2n quy\u1EC1n che gi\u1EA5u d\u1EEF li\u1EC7u nh\u1EA1y c\u1EA3m (Data Masking), ch\u1ED1ng t\u1EA3i xu\u1ED1ng v\xE0 ki\u1EC3m so\xE1t nh\u1EADt k\xFD truy c\u1EADp t\u1EA1i site BPO.",
          "K\u1EBFt n\u1ED1i lu\u1ED3ng b\xE1o c\xE1o n\u0103ng su\u1EA5t, Aux Codes v\xE0 ch\u1EA5t l\u01B0\u1EE3ng c\u1EE7a t\u1EEBng site BPO v\u1EC1 Dashboard t\u1ED5ng h\u1EE3p chung.",
          "C\u1EA5u h\xECnh l\u1ECDc t\xE1ch d\u1EEF li\u1EC7u theo t\u1EEBng \u0111\u1ED1i t\xE1c (Vendor A vs Vendor B vs In-house) \u0111\u1EC3 so s\xE1nh tr\u1EF1c di\u1EC7n h\xE0ng ng\xE0y.",
          "Ki\u1EC3m tra \u0111\u1ECBnh k\u1EF3 h\u1EA1 t\u1EA7ng m\u1EA1ng, thi\u1EBFt b\u1ECB \u0111\u1EA7u cu\u1ED1i v\xE0 m\xF4i tr\u01B0\u1EDDng l\xE0m vi\u1EC7c ch\u1ED1ng \u1ED3n t\u1EA1i v\u0103n ph\xF2ng \u0111\u1ED1i t\xE1c."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng ph\xE2n quy\u1EC1n an to\xE0n cho BPO v\xE0 Dashboard gi\xE1m s\xE1t hi\u1EC7u su\u1EA5t \u0111a \u0111\u1ED1i t\xE1c."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Chu\u1EA9n h\xF3a quy tr\xECnh tuy\u1EC3n d\u1EE5ng \u0111\u1EA7u v\xE0o & s\xE1t h\u1EA1ch Train-the-Trainer",
        intro: "Ch\u1EB7n \u0111\u1EE9ng l\u1ED7i ch\u1EA5t l\u01B0\u1EE3ng t\u1EEB g\u1ED1c b\u1EB1ng c\xE1ch ki\u1EC3m so\xE1t ch\u1EB7t ti\xEAu chu\u1EA9n \u0111\u1EA7u v\xE0o v\xE0 n\u0103ng l\u1EF1c gi\u1EA3ng vi\xEAn \u0111\u1ED1i t\xE1c.",
        tasks: [
          "Ban h\xE0nh b\u1ED9 ti\xEAu ch\xED tuy\u1EC3n d\u1EE5ng chu\u1EA9n (gi\u1ECDng n\xF3i, k\u1EF9 n\u0103ng \u0111\xE1nh m\xE1y, t\u01B0 duy x\u1EED l\xFD) cho \u0111\u1ED1i t\xE1c \xE1p d\u1EE5ng khi tuy\u1EC3n \u1EE9ng vi\xEAn.",
          "Tri\u1EC3n khai ch\u01B0\u01A1ng tr\xECnh Train-the-Trainer \u0111\xE0o t\u1EA1o v\xE0 c\u1EA5p ch\u1EE9ng ch\u1EC9 gi\u1EA3ng d\u1EA1y cho Trainer n\u1ED9i b\u1ED9 c\u1EE7a \u0111\u1ED1i t\xE1c BPO.",
          "T\u1EA5t c\u1EA3 h\u1ECDc vi\xEAn BPO k\u1EBFt th\xFAc \u0111\xE0o t\u1EA1o ph\u1EA3i v\u01B0\u1EE3t qua b\xE0i thi s\xE1t h\u1EA1ch \u0111\u1ED9c l\u1EADp do b\u1ED9 ph\u1EADn \u0110\xE0o t\u1EA1o/QA doanh nghi\u1EC7p ch\u1EA5m tr\u01B0\u1EDBc khi l\xEAn line.",
          "\xC1p d\u1EE5ng giai \u0111o\u1EA1n Nesting (ch\u0103m s\xF3c \u0111\u1EB7c bi\u1EC7t 2 tu\u1EA7n \u0111\u1EA7u) v\u1EDBi t\u1EF7 l\u1EC7 ki\u1EC3m tra QA 100% ca \u0111\u1EA7u ti\xEAn.",
          "Y\xEAu c\u1EA7u c\u1EADp nh\u1EADt \u0111\xE0o t\u1EA1o b\u1ED5 sung ngay trong v\xF2ng 48 gi\u1EDD m\u1ED7i khi c\xF3 thay \u0111\u1ED5i ch\xEDnh s\xE1ch s\u1EA3n ph\u1EA9m."
        ],
        deliverable: "B\u1ED9 chu\u1EA9n \u0111\u1EA7u v\xE0o nh\xE2n s\u1EF1 BPO, Quy tr\xECnh Train-the-Trainer v\xE0 C\u1ED5ng s\xE1t h\u1EA1ch tr\u01B0\u1EDBc Go-live."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "V\u1EADn h\xE0nh quy tr\xECnh Calibration QA ch\xE9o h\xE0ng tu\u1EA7n",
        intro: "\u0110\u01B0a b\u1ED9 ph\u1EADn QA hai b\xEAn v\u1EC1 c\xF9ng m\u1ED9t th\u01B0\u1EDBc \u0111o chu\u1EA9n m\u1EF1c, lo\u1EA1i b\u1ECF ho\xE0n to\xE0n tranh c\xE3i v\u1EC1 \u0111i\u1EC3m s\u1ED1.",
        tasks: [
          "T\u1ED5 ch\u1EE9c bu\u1ED5i Calibration h\xE0ng tu\u1EA7n gi\u1EEFa QA doanh nghi\u1EC7p, QA BPO v\xE0 Team Lead hai b\xEAn c\xF9ng ch\u1EA5m ng\u1EABu nhi\xEAn 5\u201310 ca th\u1EF1c t\u1EBF.",
          "Ph\xE2n t\xEDch chi ti\u1EBFt t\u1EEBng ti\xEAu ch\xED ch\u1EA5m l\u1EC7ch nhau v\xE0 th\u1ED1ng nh\u1EA5t quy chu\u1EA9n hi\u1EC3u \u0111\xFAng trong T\xE0i li\u1EC7u H\u01B0\u1EDBng d\u1EABn QA.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra ch\xE9o m\xF9 (Blind Audit) l\u1EA1i 20% s\u1ED1 ca QA c\u1EE7a \u0111\u1ED1i t\xE1c \u0111\xE3 ch\u1EA5m \u0111\u1EC3 \u0111o l\u01B0\u1EDDng \u0111\u1ED9 ch\xEDnh x\xE1c.",
          "\xC1p d\u1EE5ng c\u01A1 ch\u1EBF ph\u1EA3n bi\u1EC7n \u0111i\u1EC3m s\u1ED1 (QA Dispute) minh b\u1EA1ch v\u1EDBi th\u1EDDi h\u1EA1n gi\u1EA3i quy\u1EBFt trong 48 gi\u1EDD.",
          "Theo d\xF5i ch\u1EC9 s\u1ED1 ch\xEAnh l\u1EC7ch \u0111i\u1EC3m QA (Variance) v\xE0 \u0111\u1EB7t m\u1EE5c ti\xEAu duy tr\xEC \u1ED5n \u0111\u1ECBnh d\u01B0\u1EDBi 2.5\u20133%."
        ],
        note: "M\u1ECDi bu\u1ED5i Calibration \u0111\u1EC1u c\xF3 bi\xEAn b\u1EA3n ghi l\u1EA1i c\xE1c ca m\u1EABu \u0111i\u1EC3n h\xECnh (Golden Calls/Chats) \u0111\u1EC3 b\u1ED5 sung v\xE0o kho t\xE0i li\u1EC7u hu\u1EA5n luy\u1EC7n.",
        deliverable: "Quy tr\xECnh Calibration QA Tu\u1EA7n v\xE0 B\u1ED9 Th\u01B0 vi\u1EC7n Ca m\u1EABu Chu\u1EA9n m\u1EF1c chung hai b\xEAn."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p x\u1EED l\xFD khi\u1EBFu n\u1EA1i & h\xE0nh \u0111\u1ED9ng kh\u1EAFc ph\u1EE5c (CAPA)",
        intro: "R\xFAt ng\u1EAFn th\u1EDDi gian ph\u1ED1i h\u1EE3p khi c\xF3 s\u1EF1 c\u1ED1 ph\xE1t sinh t\u1EEB ph\xEDa \u0111\u1ED1i t\xE1c thu\xEA ngo\xE0i.",
        tasks: [
          "Thi\u1EBFt l\u1EADp k\xEAnh c\u1EA3nh b\xE1o nhanh (Fast-track Escalation) gi\u1EEFa b\u1ED9 ph\u1EADn Qu\u1EA3n l\xFD khi\u1EBFu n\u1EA1i n\u1ED9i b\u1ED9 v\xE0 Gi\xE1m \u0111\u1ED1c V\u1EADn h\xE0nh BPO.",
          "Quy \u0111\u1ECBnh SLA ph\u1EA3n h\u1ED3i x\xE1c minh ghi \xE2m/l\u1ECBch s\u1EED x\u1EED l\xFD t\u1EEB ph\xEDa \u0111\u1ED1i t\xE1c trong v\xF2ng \u2264 2 gi\u1EDD \u0111\u1ED1i v\u1EDBi ca kh\u1EA9n c\u1EA5p.",
          "\xC1p d\u1EE5ng bi\u1EC3u m\u1EABu K\u1EBF ho\u1EA1ch H\xE0nh \u0111\u1ED9ng Kh\u1EAFc ph\u1EE5c (CAPA) b\u1EAFt bu\u1ED9c cho m\u1ED7i l\u1ED7i h\u1EC7 th\u1ED1ng ho\u1EB7c nh\xF3m nh\xE2n s\u1EF1 BPO c\xF3 KPI \u0111\u1ECF 2 tu\u1EA7n li\xEAn ti\u1EBFp.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra \u0111\u1ED9t xu\u1EA5t (Mystery Shopper / Live Monitoring) ch\u1EA5t l\u01B0\u1EE3ng ca \u0111\xEAm v\xE0 cu\u1ED1i tu\u1EA7n t\u1EA1i site \u0111\u1ED1i t\xE1c.",
          "Quy \u0111\u1ECBnh r\xF5 quy tr\xECnh t\u1EA1m ng\u01B0ng ph\xE2n ca ho\u1EB7c thay th\u1EBF nh\xE2n s\u1EF1 BPO kh\xF4ng \u0111\u1EA1t chu\u1EA9n sau 2 l\u1EA7n hu\u1EA5n luy\u1EC7n l\u1EA1i."
        ],
        deliverable: "Quy tr\xECnh x\u1EED l\xFD s\u1EF1 c\u1ED1 BPO Fast-track v\xE0 Bi\u1EC3u m\u1EABu qu\u1EA3n tr\u1ECB kh\u1EAFc ph\u1EE5c CAPA."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "T\u1ED5 ch\u1EE9c giao ban v\u1EADn h\xE0nh & chuy\u1EBFn ki\u1EC3m tra th\u1EF1c \u0111\u1ECBa (Site Visit)",
        intro: "Duy tr\xEC s\u1EF1 g\u1EAFn k\u1EBFt v\u1EADn h\xE0nh s\xE1t sao v\xE0 kh\xEDch l\u1EC7 tinh th\u1EA7n ph\u1EE5c v\u1EE5 kh\xE1ch h\xE0ng t\u1EA1i c\xE1c trung t\xE2m BPO.",
        tasks: [
          "T\u1ED5 ch\u1EE9c h\u1ECDp Weekly Operational Review h\xE0ng tu\u1EA7n r\xE0 so\xE1t Forecast t\u1EA3i tu\u1EA7n t\u1EDBi, t\u1EF7 l\u1EC7 \u0111\xE1p \u1EE9ng l\u1ECBch tr\u1EF1c v\xE0 \u0111i\u1EC3m ngh\u1EBDn nghi\u1EC7p v\u1EE5.",
          "Ch\u1EE7 tr\xEC Monthly Business Review (MBR) c\u1EA5p qu\u1EA3n l\xFD \u0111\xE1nh gi\xE1 Vendor Scorecard, thanh to\xE1n th\u01B0\u1EDFng ph\u1EA1t v\xE0 k\u1EBF ho\u1EA1ch nh\xE2n l\u1EF1c qu\xFD.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra th\u1EF1c \u0111\u1ECBa (Site Visit) \u0111\u1ECBnh k\u1EF3 h\xE0ng th\xE1ng t\u1EA1i v\u0103n ph\xF2ng BPO \u0111\u1EC3 ki\u1EC3m tra an to\xE0n b\u1EA3o m\u1EADt v\xE0 tr\xF2 chuy\u1EC7n tr\u1EF1c ti\u1EBFp v\u1EDBi Agent.",
          "Truy\u1EC1n th\xF4ng c\xE1c chi\u1EBFn d\u1ECBch thi \u0111ua khen th\u01B0\u1EDFng c\u1EE7a doanh nghi\u1EC7p \xE1p d\u1EE5ng b\xECnh \u0111\u1EB3ng cho nh\xE2n s\u1EF1 BPO xu\u1EA5t s\u1EAFc.",
          "Thu th\u1EADp ph\u1EA3n h\u1ED3i ng\u01B0\u1EE3c t\u1EEB \u0111\u1ED9i ng\u0169 BPO v\u1EC1 nh\u1EEFng kh\xF3 kh\u0103n khi d\xF9ng c\xF4ng c\u1EE5 ho\u1EB7c quy tr\xECnh c\u1EE7a doanh nghi\u1EC7p."
        ],
        deliverable: "L\u1ECBch nghi th\u1EE9c WBR/MBR v\xE0 B\u1ED9 Checklist Ki\u1EC3m tra Th\u1EF1c \u0111\u1ECBa (Site Audit) chu\u1EA9n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Qu\u1EA3n tr\u1ECB r\u1EE7i ro ph\u1EE5 thu\u1ED9c & ho\u1EA1ch \u0111\u1ECBnh \u0111a ngu\u1ED3n \u0111\u1ED1i t\xE1c (Multi-vendor)",
        intro: "B\u1EA3o \u0111\u1EA3m t\xEDnh li\xEAn t\u1EE5c kinh doanh (BCP) v\xE0 t\u1EA1o \u0111\xF2n b\u1EA9y t\u1ED1i \u01B0u chi ph\xED d\xE0i h\u1EA1n.",
        tasks: [
          "\xC1p d\u1EE5ng chi\u1EBFn l\u01B0\u1EE3c ph\xE2n b\u1ED5 t\u1EF7 tr\u1ECDng s\u1EA3n l\u01B0\u1EE3ng h\u1EE3p l\xFD gi\u1EEFa \u0111\u1ED9i ng\u0169 In-house v\xE0 t\u1ED1i thi\u1EC3u 2 \u0111\u1ED1i t\xE1c BPO \u0111\u1EC3 tr\xE1nh r\u1EE7i ro \u0111\u1ED9c quy\u1EC1n.",
          "Ph\xE2n t\xE1ch m\u1EA3ng vi\u1EC7c nh\u1EA1y c\u1EA3m (VIP, Khi\u1EBFu n\u1EA1i ph\u1EE9c t\u1EA1p, S\u1EF1 c\u1ED1 t\xE0i ch\xEDnh) cho In-house v\xE0 m\u1EA3ng chu\u1EA9n h\xF3a cho BPO.",
          "X\xE2y d\u1EF1ng k\u1ECBch b\u1EA3n \u0111i\u1EC1u chuy\u1EC3n t\u1EA3i kh\u1EA9n c\u1EA5p sang \u0111\u1ED1i t\xE1c d\u1EF1 ph\xF2ng n\u1EBFu m\u1ED9t site g\u1EB7p s\u1EF1 c\u1ED1 \u0111i\u1EC7n/m\u1EA1ng ho\u1EB7c thi\xEAn tai.",
          "\u0110\xE1nh gi\xE1 \u0111\u1ECBnh k\u1EF3 n\u0103ng l\u1EF1c t\xE0i ch\xEDnh, uy t\xEDn nh\xE2n s\u1EF1 v\xE0 m\u1EE9c \u0111\u1ED9 s\u1EB5n s\xE0ng m\u1EDF r\u1ED9ng c\u1EE7a t\u1EEBng \u0111\u1ED1i t\xE1c h\xE0ng n\u0103m.",
          "\u0110\xF3ng g\xF3i b\xE0i h\u1ECDc qu\u1EA3n tr\u1ECB \u0111\u1ED1i t\xE1c \u0111\u1EC3 t\u1ED1i \u01B0u \u0111i\u1EC1u kho\u1EA3n t\xE1i k\xFD h\u1EE3p \u0111\u1ED3ng h\u1EB1ng n\u0103m."
        ],
        deliverable: "Chi\u1EBFn l\u01B0\u1EE3c Multi-vendor & K\u1EBF ho\u1EA1ch \u0110\u1EA3m b\u1EA3o Li\xEAn t\u1EE5c D\u1ECBch v\u1EE5 BPO (BCP)."
      }
    ],
    methodology: {
      intro: 'D\u1EF1 \xE1n v\u1EADn h\xE0nh theo m\xF4 h\xECnh Governance 360\xB0 "Trust but Verify" \u2014 Trao c\xF4ng c\u1EE5 v\xE0 chu\u1EA9n m\u1EF1c th\u1ED1ng nh\u1EA5t, \u0111\u1ED3ng th\u1EDDi ki\u1EC3m ch\u1EE9ng li\xEAn t\u1EE5c b\u1EB1ng d\u1EEF li\u1EC7u \u0111\u1ED9c l\u1EADp.',
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Chu\u1EA9n h\xF3a Lu\u1EADt ch\u01A1i", desc: "Thi\u1EBFt l\u1EADp ph\u1EE5 l\u1EE5c SLA/KPI, Vendor Scorecard v\xE0 ti\xEAu chu\u1EA9n b\u1EA3o m\u1EADt." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "\u0110\u1ED3ng b\u1ED9 H\u1EC7 th\u1ED1ng", desc: "\u0110\u01B0a BPO l\xEAn chung CRM/Dashboard v\xE0 ki\u1EC3m so\xE1t quy\u1EC1n truy c\u1EADp an to\xE0n." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Chu\u1EA9n h\xF3a \u0110\xE0o t\u1EA1o", desc: "\xC1p d\u1EE5ng Train-the-Trainer v\xE0 s\xE1t h\u1EA1ch \u0111\u1ED9c l\u1EADp tr\u01B0\u1EDBc khi nh\xE2n s\u1EF1 BPO l\xEAn line." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Calibration & CAPA", desc: "Hi\u1EC7u chu\u1EA9n QA h\xE0ng tu\u1EA7n, ki\u1EC3m tra th\u1EF1c \u0111\u1ECBa v\xE0 x\u1EED l\xFD nhanh \u0111i\u1EC3m ngh\u1EBDn." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Scorecard & T\u1ED1i \u01B0u", desc: "Ch\u1EA5m \u0111i\u1EC3m th\xE1ng, \u0111i\u1EC1u ph\u1ED1i s\u1EA3n l\u01B0\u1EE3ng theo hi\u1EC7u qu\u1EA3 v\xE0 m\u1EDF r\u1ED9ng Multi-vendor." }
      ],
      outro: "M\u1ECDi \u0111\xE1nh gi\xE1 \u0111\u1ED1i t\xE1c \u0111\u1EC1u c\u0103n c\u1EE9 tr\xEAn s\u1ED1 li\u1EC7u tr\xEDch xu\u1EA5t t\u1EEB h\u1EC7 th\u1ED1ng n\u1ED9i b\u1ED9 v\xE0 bi\xEAn b\u1EA3n Calibration \u0111\xE3 k\xFD x\xE1c nh\u1EADn hai b\xEAn."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 qu\u1EA3n tr\u1ECB BPO \u0111\u01B0\u1EE3c ki\u1EC3m so\xE1t ch\u1EB7t qua b\u1ED9 7 ch\u1EC9 s\u1ED1 then ch\u1ED1t tr\xEAn b\u1EA3ng \u0111i\u1EC3m \u0111\u1ED1i t\xE1c h\xE0ng th\xE1ng.",
      table: [
        { category: "Tu\xE2n th\u1EE7 Ch\u1EA5t l\u01B0\u1EE3ng BPO", indicators: "\u0110\u1EA1t > 92% \u0111i\u1EC3m tu\xE2n th\u1EE7 ch\u1EA5t l\u01B0\u1EE3ng v\xE0 quy tr\xECnh chu\u1EA9n" },
        { category: "\u0110\u1ED9 l\u1EC7ch Calibration QA", indicators: "< 3% ch\xEAnh l\u1EC7ch \u0111i\u1EC3m ch\u1EA5m gi\u1EEFa QA n\u1ED9i b\u1ED9 v\xE0 QA \u0111\u1ED1i t\xE1c" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\u1ED1i h\u1EE3p Khi\u1EBFu n\u1EA1i", indicators: "Gi\u1EA3m 25% th\u1EDDi gian \u0111i\u1EC1u tra v\xE0 x\u1EED l\xFD khi\u1EBFu n\u1EA1i li\xEAn quan BPO" },
        { category: "T\u1EF7 l\u1EC7 \u0110\u1EA1t Chu\u1EA9n Go-live", indicators: "100% nh\xE2n s\u1EF1 BPO qua k\u1EF3 s\xE1t h\u1EA1ch \u0111\u1ED9c l\u1EADp tr\u01B0\u1EDBc khi ti\u1EBFp nh\u1EADn kh\xE1ch" },
        { category: "Tu\xE2n th\u1EE7 L\u1ECBch tr\u1EF1c & SLA", indicators: "\u2265 95% ho\xE0n th\xE0nh cam k\u1EBFt \u0111\u1ECBnh bi\xEAn gi\u1EDD cao \u0111i\u1EC3m v\xE0 SLA k\xEAnh" },
        { category: "An to\xE0n B\u1EA3o m\u1EADt D\u1EEF li\u1EC7u", indicators: "0 s\u1EF1 c\u1ED1 r\xF2 r\u1EC9 d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng t\u1EA1i c\xE1c \u0111\u1EA7u c\u1EA7u BPO" },
        { category: "T\xEDnh Minh b\u1EA1ch B\xE1o c\xE1o", indicators: "100% s\u1ED1 li\u1EC7u BPO c\u1EADp nh\u1EADt tr\u1EF1c ti\u1EBFp l\xEAn Dashboard t\u1EADp trung" }
      ],
      outro: "Vendor Scorecard \u0111\u01B0\u1EE3c c\xF4ng b\u1ED1 v\xE0o ng\xE0y 05 h\xE0ng th\xE1ng l\xE0m c\u0103n c\u1EE9 nghi\u1EC7m thu thanh to\xE1n v\xE0 t\xE1i ph\xE2n b\u1ED5 s\u1EA3n l\u01B0\u1EE3ng qu\xFD ti\u1EBFp theo."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB \u0110\u1ED1i t\xE1c Thu\xEA ngo\xE0i (BPO) \u0111\u1EA1i di\u1EC7n doanh nghi\u1EC7p qu\u1EA3n l\xFD to\xE0n di\u1EC7n c\xE1c \u0111\u1ED1i t\xE1c thu\xEA ngo\xE0i, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Thi\u1EBFt l\u1EADp chu\u1EA9n m\u1EF1c", desc: "X\xE2y d\u1EF1ng khung SLA/KPI, Vendor Scorecard v\xE0 ti\xEAu chu\u1EA9n b\u1EA3o m\u1EADt \xE1p d\u1EE5ng chung cho \u0111\u1ED1i t\xE1c." },
        { role: "Qu\u1EA3n tr\u1ECB h\u1EE3p \u0111\u1ED3ng", desc: "Ch\u1EE7 tr\xEC nghi\u1EC7m thu thanh to\xE1n, c\u01A1 ch\u1EBF th\u01B0\u1EDFng ph\u1EA1t ch\u1EA5t l\u01B0\u1EE3ng v\xE0 \u0111i\u1EC1u ph\u1ED1i s\u1EA3n l\u01B0\u1EE3ng gi\u1EEFa c\xE1c Vendor." },
        { role: "Hi\u1EC7u chu\u1EA9n QA", desc: "B\u1EA3o \u0111\u1EA3m QA hai b\xEAn ch\u1EA5m c\xF9ng m\u1ED9t th\u01B0\u1EDBc \u0111o th\xF4ng qua nh\u1ECBp Calibration h\xE0ng tu\u1EA7n." },
        { role: "Ki\u1EC3m so\xE1t \u0111\xE0o t\u1EA1o", desc: "Ph\xEA duy\u1EC7t n\u0103ng l\u1EF1c gi\u1EA3ng vi\xEAn \u0111\u1ED1i t\xE1c v\xE0 t\u1ED5 ch\u1EE9c s\xE1t h\u1EA1ch \u0111\u1ED9c l\u1EADp tr\u01B0\u1EDBc Go-live." },
        { role: "Gi\xE1m s\xE1t d\u1EEF li\u1EC7u", desc: "\u0110\u01B0a to\xE0n b\u1ED9 d\u1EEF li\u1EC7u hi\u1EC7u su\u1EA5t \u0111\u1ED1i t\xE1c l\xEAn Dashboard t\u1EADp trung \u0111\u1EC3 theo d\xF5i realtime." },
        { role: "\u0110i\u1EC1u ph\u1ED1i s\u1EF1 c\u1ED1", desc: "D\u1EABn d\u1EAFt x\u1EED l\xFD c\xE1c khi\u1EBFu n\u1EA1i nghi\xEAm tr\u1ECDng v\xE0 y\xEAu c\u1EA7u th\u1EF1c thi k\u1EBF ho\u1EA1ch kh\u1EAFc ph\u1EE5c CAPA." },
        { role: "X\xE2y d\u1EF1ng \u0111\u1ED1i t\xE1c", desc: "Th\xFAc \u0111\u1EA9y v\u0103n h\xF3a h\u1EE3p t\xE1c minh b\u1EA1ch, coi BPO l\xE0 c\xE1nh tay n\u1ED1i d\xE0i c\u1EE7a th\u01B0\u01A1ng hi\u1EC7u." }
      ]
    },
    expectedOutcomes: {
      intro: "Khung qu\u1EA3n tr\u1ECB BPO 360\xB0 gi\xFAp doanh nghi\u1EC7p v\u1EEBa khai th\xE1c \u0111\u01B0\u1EE3c l\u1EE3i th\u1EBF quy m\xF4 c\u1EE7a thu\xEA ngo\xE0i, v\u1EEBa gi\u1EEF tr\u1ECDn ch\u1EA5t l\u01B0\u1EE3ng th\u01B0\u01A1ng hi\u1EC7u:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Ranh gi\u1EDBi tr\xE1ch nhi\u1EC7m gi\u1EEFa In-house v\xE0 BPO minh b\u1EA1ch; c\u01A1 ch\u1EBF \u0111i\u1EC1u ph\u1ED1i s\u1EA3n l\u01B0\u1EE3ng linh ho\u1EA1t." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED1i t\xE1c v\u01B0\u1EE3t ng\u01B0\u1EE1ng 92%, gi\u1EA3m 25% th\u1EDDi gian ph\u1ED1i h\u1EE3p x\u1EED l\xFD khi\u1EBFu n\u1EA1i ph\xE1t sinh." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Nh\xE2n s\u1EF1 BPO \u0111\u01B0\u1EE3c \u0111\xE0o t\u1EA1o b\xE0i b\u1EA3n v\xE0 c\xF4ng nh\u1EADn c\xF4ng b\u1EB1ng, gi\xFAp \u1ED5n \u0111\u1ECBnh \u0111\u1ED9i ng\u0169 t\u1EA1i site." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "100% thao t\xE1c BPO n\u1EB1m tr\xEAn h\u1EA1 t\u1EA7ng b\u1EA3o m\u1EADt t\u1EADp trung, s\u1ED1 li\u1EC7u \u0111\u1ED1i so\xE1t t\u1EE9c th\xEC kh\xF4ng tranh c\xE3i." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Nh\u1EADn \u0111\u01B0\u1EE3c th\xE1i \u0111\u1ED9 ph\u1EE5c v\u1EE5 v\xE0 c\xE2u tr\u1EA3 l\u1EDDi \u0111\u1ED3ng nh\u1EA5t d\xF9 k\u1EBFt n\u1ED1i v\u1EDBi \u0111\u1EA7u c\u1EA7u n\u1ED9i b\u1ED9 hay thu\xEA ngo\xE0i." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "M\u1EDF r\u1ED9ng nhanh c\xF4ng su\u1EA5t ph\u1EE5c v\u1EE5 m\xF9a cao \u0111i\u1EC3m m\xE0 v\u1EABn ki\u1EC3m so\xE1t ch\u1EB7t chi ph\xED v\xE0 r\u1EE7i ro th\u01B0\u01A1ng hi\u1EC7u." }
      ],
      outro: "M\xF4 h\xECnh qu\u1EA3n tr\u1ECB BPO tr\u1EDF th\xE0nh khung chu\u1EA9n gi\xFAp doanh nghi\u1EC7p t\u1EF1 tin nh\xE2n r\u1ED9ng m\u1EA1ng l\u01B0\u1EDBi \u0111\u1ED1i t\xE1c d\u1ECBch v\u1EE5 khi t\u0103ng tr\u01B0\u1EDFng."
    },
    philosophy: {
      paragraphs: [
        "Kh\xE1ch h\xE0ng kh\xF4ng bao gi\u1EDD ph\xE2n bi\u1EC7t \u0111\xE2u l\xE0 nh\xE2n vi\xEAn ch\xEDnh th\u1EE9c c\u1EE7a b\u1EA1n v\xE0 \u0111\xE2u l\xE0 nh\xE2n s\u1EF1 thu\xEA ngo\xE0i \u2014 trong m\u1EAFt h\u1ECD, b\u1EA5t k\u1EF3 ai nh\u1EA5c m\xE1y hay tr\u1EA3 l\u1EDDi tin nh\u1EAFn \u0111\u1EC1u l\xE0 g\u01B0\u01A1ng m\u1EB7t \u0111\u1EA1i di\u1EC7n c\u1EE7a th\u01B0\u01A1ng hi\u1EC7u.",
        'V\xEC v\u1EADy, thu\xEA ngo\xE0i (Outsourcing) kh\xF4ng c\xF3 ngh\u0129a l\xE0 "kho\xE1n tr\u1EAFng" r\u1EE7i ro v\xE0 ch\u1EA5t l\u01B0\u1EE3ng. Qu\u1EA3n tr\u1ECB BPO hi\u1EC7u qu\u1EA3 \u0111\xF2i h\u1ECFi s\u1EF1 k\u1EBFt h\u1EE3p gi\u1EEFa k\u1EF7 lu\u1EADt h\u1EE3p \u0111\u1ED3ng ch\u1EB7t ch\u1EBD, minh b\u1EA1ch d\u1EEF li\u1EC7u tuy\u1EC7t \u0111\u1ED1i v\xE0 tinh th\u1EA7n \u0111\u1ED3ng h\xE0nh chuy\u1EC3n giao n\u0103ng l\u1EF1c.',
        "Khi \u0111\u1ED1i t\xE1c hi\u1EC3u r\xF5 th\u01B0\u1EDBc \u0111o chu\u1EA9n m\u1EF1c v\xE0 \u0111\u01B0\u1EE3c trang b\u1ECB c\xF9ng h\u1EC7 th\u1ED1ng v\u1EDBi \u0111\u1ED9i ng\u0169 n\u1ED9i b\u1ED9, h\u1ECD s\u1EBD tr\u1EDF th\xE0nh \u0111\u1ED3ng minh chi\u1EBFn l\u01B0\u1EE3c v\u1EEFng ch\u1EAFc nh\u1EA5t c\u1EE7a doanh nghi\u1EC7p."
      ],
      coreMessage: "Qu\u1EA3n tr\u1ECB minh b\u1EA1ch, \u0111\u1ED1i t\xE1c \u0111\u1ED3ng h\xE0nh, ch\u1EA5t l\u01B0\u1EE3ng v\u01B0\u1EE3t tr\u1ED9i."
    }
  },
  p5_5: {
    subtitleEn: "Service Change Management & 4-Tier Crisis Escalation Playbook",
    tagline: "C\u1EA3nh b\xE1o s\u1EDBm 4 c\u1EA5p \u0111\u1ED9 \u2013 Th\xF4ng \u0111i\u1EC7p 15 ph\xFAt \u2013 \u1ED4n \u0111\u1ECBnh t\xE2m l\xFD \u2013 Ch\u1EE7 \u0111\u1ED9ng th\xEDch \u1EE9ng bi\u1EBFn \u0111\u1ED9ng.",
    overview: [
      "Qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i v\xE0 \u1EE9ng ph\xF3 kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5 l\xE0 d\u1EF1 \xE1n thi\u1EBFt l\u1EADp l\xE1 ch\u1EAFn v\u1EADn h\xE0nh xuy\xEAn su\u1ED1t gi\xFAp kh\u1ED1i CSKH ch\u1EE7 \u0111\u1ED9ng th\xEDch \u1EE9ng tr\u01B0\u1EDBc c\xE1c \u0111\u1EE3t n\xE2ng c\u1EA5p h\u1EC7 th\u1ED1ng, thay \u0111\u1ED5i ch\xEDnh s\xE1ch s\u1EA3n ph\u1EA9m \u0111\u1ED9t xu\u1EA5t hay s\u1EF1 c\u1ED1 k\u1EF9 thu\u1EADt di\u1EC7n r\u1ED9ng g\xE2y t\u0103ng t\u1EA3i b\u1EA5t th\u01B0\u1EDDng.",
      "\u0110i\u1EC3m c\u1ED1t l\xF5i c\u1EE7a d\u1EF1 \xE1n l\xE0 x\xE2y d\u1EF1ng Ma tr\u1EADn c\u1EA3nh b\xE1o s\u1EDBm 4 c\u1EA5p \u0111\u1ED9 (Xanh \u2013 V\xE0ng \u2013 Cam \u2013 \u0110\u1ECF) k\u1EBFt n\u1ED1i ch\u1EB7t ch\u1EBD gi\u1EEFa K\u1EF9 thu\u1EADt, S\u1EA3n ph\u1EA9m, Truy\u1EC1n th\xF4ng v\xE0 T\u1ED5ng \u0111\xE0i, \u0111i k\xE8m quy tr\xECnh k\xEDch ho\u1EA1t b\u1ED9 th\xF4ng \u0111i\u1EC7p ph\xE1t ng\xF4n chu\u1EA9n (Holding Statements) trong v\xF2ng 15 ph\xFAt \u0111\u1EC3 d\u1EADp t\u1EAFt kh\u1EE7ng ho\u1EA3ng th\xF4ng tin ngay t\u1EEB \u0111\u1EA7u.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB Thay \u0111\u1ED5i D\u1ECBch v\u1EE5, tr\u1ECDng t\xE2m l\xE0 b\u1EA3o v\u1EC7 \u0111\u1ED3ng th\u1EDDi hai m\u1EB7t tr\u1EADn: gi\u1EEF v\u1EEFng s\u1EF1 minh b\u1EA1ch an t\xE2m cho kh\xE1ch h\xE0ng b\xEAn ngo\xE0i v\xE0 \u1ED5n \u0111\u1ECBnh t\xE2m l\xFD \u2013 thao t\xE1c c\u1EE7a nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u tr\u01B0\u1EDBc m\u1ECDi bi\u1EBFn \u0111\u1ED9ng, gi\u1EA3i t\u1ECFa t\u1EE9c th\u1EDDi \xE1p l\u1EF1c ngh\u1EBDn t\u1ED5ng \u0111\xE0i t\u0103ng g\u1EA5p 20 l\u1EA7n."
    ],
    context: {
      intro: "Trong th\u1EF1c t\u1EBF v\u1EADn h\xE0nh doanh nghi\u1EC7p c\xF4ng ngh\u1EC7 v\xE0 t\xE0i ch\xEDnh s\u1ED1 t\u0103ng tr\u01B0\u1EDFng nhanh, 7 \u0111i\u1EC3m y\u1EBFu l\u1EDBn th\u01B0\u1EDDng b\u1ED9c l\u1ED9 khi thay \u0111\u1ED5i ch\xEDnh s\xE1ch ho\u1EB7c x\u1EA3y ra bi\u1EBFn c\u1ED1:",
      challenges: [
        "C\xE1c ph\xF2ng ban thay \u0111\u1ED5i t\xEDnh n\u0103ng, bi\u1EC3u ph\xED ho\u1EB7c b\u1EA3o tr\xEC h\u1EC7 th\u1ED1ng m\xE0 b\xE1o mu\u1ED9n cho CSKH khi\u1EBFn tuy\u1EBFn \u0111\u1EA7u b\u1ECB \u0111\u1ED9ng ho\xE0n to\xE0n khi kh\xE1ch g\u1ECDi h\u1ECFi.",
        "Khi s\u1EF1 c\u1ED1 di\u1EC7n r\u1ED9ng n\u1ED5 ra, l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi v\xE0 tin nh\u1EAFn t\u0103ng \u0111\u1ED9t bi\u1EBFn g\u1EA5p 10\u201320 l\u1EA7n khi\u1EBFn t\u1ED5ng \u0111\xE0i ngh\u1EBDn c\u1EE9ng, th\u1EDDi gian ch\u1EDD t\u0103ng v\u1ECDt.",
        "Thi\u1EBFu th\xF4ng \u0111i\u1EC7p ph\xE1t ng\xF4n th\u1ED1ng nh\u1EA5t gi\u1EEFa CSKH, PR v\xE0 Kinh doanh d\u1EABn \u0111\u1EBFn m\u1ED7i k\xEAnh gi\u1EA3i th\xEDch m\u1ED9t ki\u1EC3u l\xE0m m\u1EA5t ni\u1EC1m tin kh\xE1ch h\xE0ng.",
        "Nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u ho\u1EA3ng lo\u1EA1n, ch\u1ECBu \xE1p l\u1EF1c m\u1EAFng nhi\u1EBFc t\u1EEB kh\xE1ch h\xE0ng b\u1EE9c x\xFAc nh\u01B0ng kh\xF4ng c\xF3 quy\u1EC1n h\u1EA1n hay k\u1ECBch b\u1EA3n x\u1EED l\xFD r\xF5 r\xE0ng.",
        "Ch\u01B0a ph\xE2n lo\u1EA1i c\u1EA5p \u0111\u1ED9 nghi\xEAm tr\u1ECDng c\u1EE7a bi\u1EBFn c\u1ED1 n\xEAn ph\u1EA3n \u1EE9ng l\xFAc th\xEC ch\u1EADm tr\u1EC5, l\xFAc l\u1EA1i k\xEDch \u0111\u1ED9ng d\u01B0 lu\u1EADn kh\xF4ng c\u1EA7n thi\u1EBFt.",
        "C\xE1c thay \u0111\u1ED5i ch\xEDnh s\xE1ch nh\u1EA1y c\u1EA3m kh\xF4ng c\xF3 l\u1ED9 tr\xECnh truy\u1EC1n th\xF4ng m\u1EC1m (Soft-landing) v\xE0 trang FAQ gi\u1EA3i \u0111\xE1p s\u1EB5n khi\u1EBFn l\u01B0\u1EE3ng ticket b\xF9ng n\u1ED5.",
        "Sau khi bi\u1EBFn \u0111\u1ED9ng qua \u0111i, kh\xF4ng c\xF3 quy tr\xECnh t\u1ED5ng k\u1EBFt b\xF9 \u0111\u1EAFp quy\u1EC1n l\u1EE3i hay r\xFAt kinh nghi\u1EC7m \u0111\u1EC3 ng\u0103n s\u1EF1 c\u1ED1 l\u1EB7p l\u1EA1i."
      ],
      challengeTitles: [
        "B\xE1o mu\u1ED9n tuy\u1EBFn \u0111\u1EA7u",
        "Ngh\u1EBDn t\u1EA3i g\u1EA5p 20x",
        "Ph\xE1t ng\xF4n m\xE2u thu\u1EABn",
        "\xC1p l\u1EF1c t\xE2m l\xFD Agent",
        "Thi\u1EBFu ph\xE2n t\u1EA7ng m\u1EE9c",
        "Thay \u0111\u1ED5i s\u1ED1c ch\xEDnh s\xE1ch",
        "B\u1ECF ng\u1ECF h\u1EADu s\u1EF1 c\u1ED1"
      ],
      conclusion: "C\u1EA7n chu\u1EA9n h\xF3a b\u1ED9 khung Qu\u1EA3n tr\u1ECB Thay \u0111\u1ED5i ch\u1EE7 \u0111\u1ED9ng (ADKAR) k\u1EBFt h\u1EE3p Ma tr\u1EADn c\u1EA3nh b\xE1o 4 c\u1EA5p \u0111\u1ED9 v\xE0 quy tr\xECnh ph\xE1t h\xE0nh Holding Statements trong 15 ph\xFAt."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu c\u1EA3nh b\xE1o & ph\u1EA3n \u1EE9ng nhanh",
        items: [
          "Thi\u1EBFt l\u1EADp Ma tr\u1EADn c\u1EA3nh b\xE1o r\u1EE7i ro bi\u1EBFn \u0111\u1ED9ng d\u1ECBch v\u1EE5 4 c\u1EA5p \u0111\u1ED9 (C\u1EA5p 1 \u0111\u1EBFn C\u1EA5p 4) v\u1EDBi \u0111\u1EA7u m\u1ED1i ch\u1EC9 huy v\xE0 ng\u01B0\u1EE1ng k\xEDch ho\u1EA1t r\xF5 r\xE0ng.",
          "Ban h\xE0nh b\u1ED9 th\xF4ng \u0111i\u1EC7p ph\xE1t ng\xF4n chu\u1EA9n (Holding Statements) \u0111\u1ED3ng nh\u1EA5t \u0111a k\xEAnh trong v\xF2ng \u2264 15 ph\xFAt k\u1EC3 t\u1EEB khi ph\xE1t sinh s\u1EF1 c\u1ED1.",
          "Gi\u1EA3m t\u1EA3i t\u1EE9c th\u1EDDi \xE1p l\u1EF1c ngh\u1EBDn t\u1ED5ng \u0111\xE0i t\u0103ng 20 l\u1EA7n th\xF4ng qua IVR ch\u1EE7 \u0111\u1ED9ng, th\xF4ng b\xE1o App v\xE0 chuy\u1EC3n h\u01B0\u1EDBng t\u1EF1 \u0111\u1ED9ng."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i \xEAm m\u01B0\u1EE3t",
        items: [
          "\xC1p d\u1EE5ng quy tr\xECnh Change Readiness b\u1EAFt bu\u1ED9c ki\u1EC3m tra t\xE1c \u0111\u1ED9ng CSKH v\xE0 \u0111\xE0o t\u1EA1o tuy\u1EBFn \u0111\u1EA7u tr\u01B0\u1EDBc khi thay \u0111\u1ED5i ch\xEDnh s\xE1ch.",
          "\u0110\u1EA1t t\u1EF7 l\u1EC7 100% c\xE1c \u0111\u1EE3t thay \u0111\u1ED5i ch\xEDnh s\xE1ch/n\xE2ng c\u1EA5p h\u1EC7 th\u1ED1ng di\u1EC5n ra m\u01B0\u1EE3t m\xE0, kh\xF4ng ph\xE1t sinh kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng.",
          "Chu\u1EA9n b\u1ECB s\u1EB5n trang c\xE2u h\u1ECFi th\u01B0\u1EDDng g\u1EB7p (FAQ) v\xE0 m\u1EABu c\xE2u tr\u1EA3 l\u1EDDi nhanh tr\u01B0\u1EDBc th\u1EDDi \u0111i\u1EC3m ch\xEDnh th\u1EE9c \xE1p d\u1EE5ng thay \u0111\u1ED5i."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu \u1ED5n \u0111\u1ECBnh \u0111\u1ED9i ng\u0169 & ph\u1EE5c h\u1ED3i",
        items: [
          "B\u1EA3o v\u1EC7 t\xE2m l\xFD l\xE0m vi\u1EC7c c\u1EE7a nh\xE2n s\u1EF1 tuy\u1EBFn \u0111\u1EA7u b\u1EB1ng h\u01B0\u1EDBng d\u1EABn r\xF5 r\xE0ng, ph\xE2n quy\u1EC1n h\u1ED7 tr\u1EE3 n\xF3ng v\xE0 lu\xE2n phi\xEAn gi\u1EA3i t\u1ECFa ca tr\u1EF1c.",
          "Ho\xE0n t\u1EA5t quy tr\xECnh ch\u0103m s\xF3c h\u1EADu s\u1EF1 c\u1ED1 (Post-incident Recovery) cho 100% kh\xE1ch h\xE0ng b\u1ECB \u1EA3nh h\u01B0\u1EDFng tr\u1EF1c ti\u1EBFp.",
          "R\xFAt ng\u1EAFn 50% th\u1EDDi gian ph\u1EE5c h\u1ED3i ho\xE0n to\xE0n t\u1ED3n \u0111\u1ECDng ticket (Backlog) sau m\u1ED7i bi\u1EBFn \u0111\u1ED9ng l\u1EDBn."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "X\xE2y d\u1EF1ng Ma tr\u1EADn c\u1EA3nh b\xE1o r\u1EE7i ro 4 c\u1EA5p \u0111\u1ED9",
        intro: "\u0110\u1ECBnh l\u01B0\u1EE3ng r\xF5 r\xE0ng t\u1EEBng ng\u01B0\u1EE1ng bi\u1EBFn \u0111\u1ED9ng \u0111\u1EC3 \u0111\u1ED9i ng\u0169 kh\xF4ng b\u1ECB l\xFAng t\xFAng gi\u1EEFa s\u1EF1 c\u1ED1 nh\u1ECF v\xE0 kh\u1EE7ng ho\u1EA3ng c\u1EA5p doanh nghi\u1EC7p.",
        tasks: [
          "\u0110\u1ECBnh ngh\u0129a chi ti\u1EBFt 4 c\u1EA5p \u0111\u1ED9 c\u1EA3nh b\xE1o: C\u1EA5p 1 (Nh\u1EB9 - l\u1ED7i c\u1EE5c b\u1ED9), C\u1EA5p 2 (Trung b\xECnh - t\u0103ng t\u1EA3i 2\u20133x), C\u1EA5p 3 (Nghi\xEAm tr\u1ECDng - l\u1ED7i di\u1EC7n r\u1ED9ng/ch\xEDnh s\xE1ch nh\u1EA1y c\u1EA3m), C\u1EA5p 4 (Kh\u1EE7ng ho\u1EA3ng - t\xEA li\u1EC7t d\u1ECBch v\u1EE5/nguy c\u01A1 truy\u1EC1n th\xF4ng).",
          "G\u1EAFn ng\u01B0\u1EE1ng k\xEDch ho\u1EA1t t\u1EF1 \u0111\u1ED9ng d\u1EF1a tr\xEAn l\u01B0u l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi/chat b\u1EA5t th\u01B0\u1EDDng, t\u1EF7 l\u1EC7 l\u1ED7i giao d\u1ECBch v\xE0 t\u1EEB kh\xF3a ti\xEAu c\u1EF1c tr\xEAn m\u1EA1ng x\xE3 h\u1ED9i.",
          "Ph\xE2n \u0111\u1ECBnh r\xF5 vai tr\xF2 Ch\u1EC9 huy hi\u1EC7n tr\u01B0\u1EDDng (Incident Commander), \u0110\u1EA7u m\u1ED1i K\u1EF9 thu\u1EADt, PR v\xE0 Qu\u1EA3n l\xFD ca \u1EDF t\u1EEBng c\u1EA5p \u0111\u1ED9.",
          "Thi\u1EBFt l\u1EADp k\xEAnh li\xEAn l\u1EA1c kh\u1EA9n c\u1EA5p \u0111a n\u1EC1n t\u1EA3ng (Hotline n\u1ED9i b\u1ED9, War-room chat group) ho\u1EA1t \u0111\u1ED9ng 24/7.",
          "Quy \u0111\u1ECBnh th\u1EDDi h\u1EA1n c\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i (v\xED d\u1EE5 m\u1ED7i 30 ph\xFAt \u1EDF C\u1EA5p 3\u20134) \u0111\u1EC3 tuy\u1EBFn \u0111\u1EA7u lu\xF4n n\u1EAFm ti\u1EBFn \u0111\u1ED9 kh\u1EAFc ph\u1EE5c."
        ],
        deliverable: "S\u1ED5 tay Ma tr\u1EADn C\u1EA3nh b\xE1o Bi\u1EBFn \u0111\u1ED9ng 4 C\u1EA5p \u0111\u1ED9 v\xE0 S\u01A1 \u0111\u1ED3 Ch\u1EC9 huy \u1EE8ng ph\xF3."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Chu\u1EA9n h\xF3a kho Holding Statements & th\xF4ng \u0111i\u1EC7p 15 ph\xFAt",
        intro: "Lo\u1EA1i b\u1ECF ho\xE0n to\xE0n kho\u1EA3ng tr\u1ED1ng th\xF4ng tin v\xE0 s\u1EF1 m\xE2u thu\u1EABn ph\xE1t ng\xF4n gi\u1EEFa c\xE1c k\xEAnh khi c\xF3 bi\u1EBFn \u0111\u1ED9ng.",
        tasks: [
          "So\u1EA1n s\u1EB5n b\u1ED9 khung Holding Statements cho 12 k\u1ECBch b\u1EA3n r\u1EE7i ro ph\u1ED5 bi\u1EBFn: l\u1ED7i \u0111\u0103ng nh\u1EADp, ch\u1EADm giao d\u1ECBch, b\u1EA3o tr\xEC kh\u1EA9n c\u1EA5p, thay \u0111\u1ED5i ph\xED, tin \u0111\u1ED3n b\u1EA3o m\u1EADt.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh ph\xEA duy\u1EC7t nhanh 3 b\xEAn (CSKH \u2013 Ph\xE1p ch\u1EBF \u2013 PR) g\xF3i g\u1ECDn trong t\u1ED1i \u0111a 15 ph\xFAt.",
          "Chu\u1EA9n h\xF3a 3 \u0111\u1ECBnh d\u1EA1ng th\xF4ng \u0111i\u1EC7p \u0111\u1ED3ng b\u1ED9: L\u1EDDi tho\u1EA1i \u0111\u1ECDc IVR 20 gi\xE2y, Th\xF4ng b\xE1o Banner tr\xEAn App/Chatbot v\xE0 K\u1ECBch b\u1EA3n tr\u1EA3 l\u1EDDi cho Agent.",
          "Quy \u0111\u1ECBnh danh s\xE1ch t\u1EEB ng\u1EEF c\u1EA5m d\xF9ng (g\xE2y hoang mang ho\u1EB7c \u0111\u1ED5 l\u1ED7i) v\xE0 nguy\xEAn t\u1EAFc giao ti\u1EBFp ch\xE2n th\xE0nh, minh b\u1EA1ch.",
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng c\u1EADp nh\u1EADt t\u1EE9c th\xEC l\u1EDDi ch\xE0o t\u1ED5ng \u0111\xE0i v\xE0 tin ghim Chatbot ch\u1EC9 b\u1EB1ng m\u1ED9t thao t\xE1c qu\u1EA3n tr\u1ECB."
        ],
        note: "Trong khung gi\u1EDD v\xE0ng 15 ph\xFAt \u0111\u1EA7u ti\xEAn, m\u1EE5c ti\xEAu kh\xF4ng ph\u1EA3i l\xE0 gi\u1EA3i th\xEDch k\u1EF9 thu\u1EADt s\xE2u, m\xE0 l\xE0 x\xE1c nh\u1EADn doanh nghi\u1EC7p \u0111\xE3 bi\u1EBFt s\u1EF1 c\u1ED1 v\xE0 \u0111ang b\u1EA3o v\u1EC7 quy\u1EC1n l\u1EE3i kh\xE1ch h\xE0ng.",
        deliverable: "Kho 12 m\u1EABu Holding Statements \u0111a k\u1ECBch b\u1EA3n v\xE0 Quy tr\xECnh Ph\xE1t ng\xF4n Nhanh 15 ph\xFAt."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Quy tr\xECnh qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i ch\xEDnh s\xE1ch & s\u1EA3n ph\u1EA9m (Change Readiness)",
        intro: "Ki\u1EC3m so\xE1t ch\u1EE7 \u0111\u1ED9ng c\xE1c thay \u0111\u1ED5i c\xF3 ch\u1EE7 \u0111\xEDch t\u1EEB b\xEAn trong doanh nghi\u1EC7p tr\u01B0\u1EDBc khi ra m\u1EAFt kh\xE1ch h\xE0ng.",
        tasks: [
          "\xC1p d\u1EE5ng bi\u1EC3u m\u1EABu \u0110\xE1nh gi\xE1 T\xE1c \u0111\u1ED9ng CSKH (CS Impact Assessment) b\u1EAFt bu\u1ED9c trong quy tr\xECnh ra m\u1EAFt s\u1EA3n ph\u1EA9m ho\u1EB7c \u0111\u1ED5i ch\xEDnh s\xE1ch.",
          "Ph\xE2n lo\u1EA1i m\u1EE9c \u0111\u1ED9 nh\u1EA1y c\u1EA3m c\u1EE7a thay \u0111\u1ED5i \u0111\u1EC3 d\u1EF1 b\xE1o l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi/ticket ph\xE1t sinh (Volume Spike Forecast) cho b\u1ED9 ph\u1EADn WFM.",
          "T\u1ED5 ch\u1EE9c truy\u1EC1n th\xF4ng tr\u01B0\u1EDBc (Pre-announcement) r\xF5 r\xE0ng cho kh\xE1ch h\xE0ng v\xE0 ch\u1EA1y th\u1EED nghi\u1EC7m t\u1EEBng nh\xF3m nh\u1ECF (Soft Rollout) v\u1EDBi thay \u0111\u1ED5i l\u1EDBn.",
          'Chu\u1EA9n b\u1ECB \u0111\u1EA7y \u0111\u1EE7 k\u1ECBch b\u1EA3n gi\u1EA3i th\xEDch "T\u1EA1i sao c\xF3 thay \u0111\u1ED5i n\xE0y" v\xE0 quy\u1EC1n l\u1EE3i thay th\u1EBF gi\xFAp nh\xE2n vi\xEAn thuy\u1EBFt ph\u1EE5c kh\xE1ch h\xE0ng.',
          "Thi\u1EBFt l\u1EADp \u0111\u01B0\u1EDDng d\xE2y ph\u1EA3n h\u1ED3i n\xF3ng trong 72 gi\u1EDD \u0111\u1EA7u sau khi \u0111\u1ED5i ch\xEDnh s\xE1ch \u0111\u1EC3 \u0111i\u1EC1u ch\u1EC9nh k\u1ECBp th\u1EDDi \u0111i\u1EC3m g\xE2y hi\u1EC3u nh\u1EA7m."
        ],
        deliverable: "Quy tr\xECnh Change Readiness 5 b\u01B0\u1EDBc v\xE0 B\u1EA3ng d\u1EF1 b\xE1o t\u1EA3i bi\u1EBFn \u0111\u1ED9ng ch\xEDnh s\xE1ch."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "C\u01A1 ch\u1EBF ph\xE2n lu\u1ED3ng kh\u1EA9n c\u1EA5p & gi\u1EA3i t\u1ECFa ngh\u1EBDn t\u1EA3i 20 l\u1EA7n",
        intro: "B\u1EA3o v\u1EC7 t\u1ED5ng \u0111\xE0i kh\u1ECFi t\xEA li\u1EC7t ho\xE0n to\xE0n b\u1EB1ng c\xE1c c\xF4ng c\u1EE5 \u0111i\u1EC1u h\u01B0\u1EDBng ch\u1EE7 \u0111\u1ED9ng.",
        tasks: [
          "K\xEDch ho\u1EA1t th\xF4ng b\xE1o t\u1EF1 \u0111\u1ED9ng t\u1EA1i t\u1EA7ng \u0111\u1EA7u Smart IVR v\xE0 m\xE0n h\xECnh m\u1EDF \u0111\u1EA7u Livechat n\xEAu r\xF5 s\u1EF1 c\u1ED1 \u0111ang kh\u1EAFc ph\u1EE5c \u0111\u1EC3 kh\xE1ch kh\xF4ng ph\u1EA3i ch\u1EDD g\u1EB7p Agent ch\u1EC9 \u0111\u1EC3 h\u1ECFi ti\u1EBFn \u0111\u1ED9.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF gom nh\xF3m t\u1EF1 \u0111\u1ED9ng (Auto-merge/Bulk Reply) cho c\xE1c ticket c\xF9ng ph\u1EA3n \xE1nh m\u1ED9t s\u1EF1 c\u1ED1 h\u1EC7 th\u1ED1ng.",
          "Chuy\u1EC3n h\u01B0\u1EDBng nh\xE2n s\u1EF1 kh\u1ED1i Back-office, QA, \u0110\xE0o t\u1EA1o v\xE0 Qu\u1EA3n l\xFD ca v\xE0o \u0111\u1ED9i h\xECnh \u1EE9ng c\u1EE9u tuy\u1EBFn \u0111\u1EA7u theo k\u1ECBch b\u1EA3n d\u1EF1 ph\xF2ng.",
          "M\u1EDF lu\u1ED3ng ti\u1EBFp nh\u1EADn s\u1ED1 \u0111i\u1EC7n tho\u1EA1i h\u1EB9n g\u1ECDi l\u1EA1i (Callback) ho\u1EB7c nh\u1EAFn tin th\xF4ng b\xE1o khi h\u1EC7 th\u1ED1ng kh\xF4i ph\u1EE5c thay v\xEC gi\u1EEF m\xE1y ch\u1EDD.",
          "\u01AFu ti\xEAn tuy\u1EC7t \u0111\u1ED1i \u0111\u01B0\u1EDDng d\xE2y ri\xEAng cho c\xE1c tr\u01B0\u1EDDng h\u1EE3p kh\u1EA9n c\u1EA5p kh\xF4ng li\xEAn quan \u0111\u1EBFn s\u1EF1 c\u1ED1 chung."
        ],
        deliverable: "K\u1ECBch b\u1EA3n \u0110i\u1EC1u h\u01B0\u1EDBng Kh\u1EA9n c\u1EA5p Smart IVR/Bot v\xE0 K\u1EBF ho\u1EA1ch Huy \u0111\u1ED9ng Ngu\u1ED3n l\u1EF1c D\u1EF1 ph\xF2ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "\u0110\xE0o t\u1EA1o th\xEDch \u1EE9ng & b\u1EA3o v\u1EC7 t\xE2m l\xFD nh\xE2n s\u1EF1 tuy\u1EBFn \u0111\u1EA7u",
        intro: "Trang b\u1ECB cho Agent b\u1EA3n l\u0129nh v\xE0 \u0111i\u1EC3m t\u1EF1a tinh th\u1EA7n v\u1EEFng v\xE0ng trong nh\u1EEFng ng\xE0y gi\xF4ng b\xE3o.",
        tasks: [
          "\u0110\xE0o t\u1EA1o \u0111\u1ECBnh k\u1EF3 k\u1EF9 n\u0103ng x\u1EED l\xFD kh\xE1ch h\xE0ng gi\u1EADn d\u1EEF t\u1EADp th\u1EC3 v\xE0 nh\u1EADn di\u1EC7n ranh gi\u1EDBi giao ti\u1EBFp an to\xE0n cho Agent.",
          "\xC1p d\u1EE5ng c\xF4ng c\u1EE5 h\u1ED7 tr\u1EE3 ng\u1EAFn g\u1ECDn 1 trang (Flash Card) c\u1EADp nh\u1EADt t\u1EEBng gi\u1EDD tr\xEAn m\xE0n h\xECnh l\xE0m vi\u1EC7c khi c\xF3 bi\u1EBFn \u0111\u1ED9ng.",
          "Trao quy\u1EC1n h\u1EA1n m\u1EE9c h\u1ED7 tr\u1EE3/b\u1ED3i ho\xE0n nhanh ngay t\u1EA1i ch\u1ED7 cho Team Lead \u0111\u1EC3 h\u1EA1 nhi\u1EC7t c\xE1c ca c\u0103ng th\u1EB3ng nh\u1EA5t.",
          "B\u1ED1 tr\xED th\u1EDDi gian ngh\u1EC9 ng\u1EAFn 5\u201310 ph\xFAt gi\u1EA3i t\u1ECFa t\xE2m l\xFD sau c\xE1c chu\u1ED7i cu\u1ED9c g\u1ECDi \xE1p l\u1EF1c cao (Decompression Break).",
          "Ban l\xE3nh \u0111\u1EA1o tr\u1EF1c ti\u1EBFp c\xF3 m\u1EB7t t\u1EA1i s\xE0n v\u1EADn h\xE0nh \u0111\u1ED9ng vi\xEAn v\xE0 ghi nh\u1EADn n\u1ED7 l\u1EF1c c\u1EE7a \u0111\u1ED9i ng\u0169 ngay trong t\xE2m b\xE3o."
        ],
        deliverable: "Ch\u01B0\u01A1ng tr\xECnh Hu\u1EA5n luy\u1EC7n B\u1EA3n l\u0129nh Tuy\u1EBFn \u0111\u1EA7u v\xE0 C\u01A1 ch\u1EBF Ch\u0103m s\xF3c T\xE2m l\xFD Nh\xE2n s\u1EF1 Ca b\xE3o."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Di\u1EC5n t\u1EADp m\xF4 ph\u1ECFng \u0111\u1ECBnh k\u1EF3 (Crisis Fire Drill)",
        intro: "R\xE8n luy\u1EC7n ph\u1EA3n x\u1EA1 th\u1EF1c chi\u1EBFn \u0111\u1EC3 m\u1ECDi th\xE0nh vi\xEAn kh\xF4ng b\u1EE1 ng\u1EE1 khi bi\u1EBFn c\u1ED1 th\u1EF1c s\u1EF1 x\u1EA3y ra.",
        tasks: [
          "T\u1ED5 ch\u1EE9c di\u1EC5n t\u1EADp k\u1ECBch b\u1EA3n s\u1EF1 c\u1ED1 b\u1EA5t ng\u1EDD (Tabletop & Live Fire Drill) m\u1ED7i qu\xFD m\u1ED9t l\u1EA7n v\u1EDBi s\u1EF1 tham gia c\u1EE7a CSKH, IT v\xE0 PR.",
          "\u0110o b\u1EA5m gi\u1EDD th\u1EF1c t\u1EBF t\u1EEB l\xFAc ph\xE1t b\xE1o \u0111\u1ED9ng \u0111\u1EBFn l\xFAc l\xEAn \u0111\u01B0\u1EE3c th\xF4ng b\xE1o IVR, ban h\xE0nh Holding Statement v\xE0 chia ca \u1EE9ng c\u1EE9u.",
          "Ki\u1EC3m tra l\u1EA1i danh b\u1EA1 kh\u1EA9n c\u1EA5p, quy\u1EC1n truy c\u1EADp ch\u1EC9nh s\u1EEDa IVR/Chatbot v\xE0 k\u1ECBch b\u1EA3n d\u1EF1 ph\xF2ng c\xFAp \u0111i\u1EC7n/r\u1EDBt m\u1EA1ng.",
          "Ch\u1EA5m \u0111i\u1EC3m m\u1EE9c \u0111\u1ED9 thu\u1EA7n th\u1EE5c c\u1EE7a t\u1EEBng Team Lead v\xE0 b\u1ED5 sung l\u1ED7 h\u1ED5ng quy tr\xECnh ph\xE1t hi\u1EC7n sau di\u1EC5n t\u1EADp.",
          "C\u1EADp nh\u1EADt li\xEAn t\u1EE5c c\xE1c b\xE0i h\u1ECDc v\xE0o s\u1ED5 tay \u1EE9ng ph\xF3 phi\xEAn b\u1EA3n m\u1EDBi."
        ],
        deliverable: "K\u1ECBch b\u1EA3n Di\u1EC5n t\u1EADp Crisis Fire Drill Qu\xFD v\xE0 B\xE1o c\xE1o \u0110\xE1nh gi\xE1 N\u0103ng l\u1EF1c Ph\u1EA3n \u1EE9ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ph\u1EE5c h\u1ED3i sau bi\u1EBFn \u0111\u1ED9ng & t\u1ED5ng k\u1EBFt Post-mortem kh\xF4ng \u0111\u1ED5 l\u1ED7i",
        intro: "Kh\xF4i ph\u1EE5c tr\u1ECDn v\u1EB9n ni\u1EC1m tin c\u1EE7a kh\xE1ch h\xE0ng v\xE0 bi\u1EBFn bi\u1EBFn c\u1ED1 th\xE0nh c\u1EA3i ti\u1EBFn h\u1EC7 th\u1ED1ng.",
        tasks: [
          "Tri\u1EC3n khai chi\u1EBFn d\u1ECBch nh\u1EAFn tin/g\u1ECDi \u0111i\u1EC7n xin l\u1ED7i ch\xE2n th\xE0nh v\xE0 ho\xE0n tr\u1EA3/b\xF9 \u0111\u1EAFp t\u1EF1 \u0111\u1ED9ng cho nh\xF3m kh\xE1ch h\xE0ng ch\u1ECBu thi\u1EC7t h\u1EA1i.",
          "Ch\u1EA1y t\u0103ng ca c\xF3 ki\u1EC3m so\xE1t ho\u1EB7c t\u1EF1 \u0111\u1ED9ng \u0111\xF3ng h\xE0ng lo\u1EA1t ticket s\u1EF1 c\u1ED1 \u0111\xE3 kh\u1EAFc ph\u1EE5c xong k\xE8m th\xF4ng b\xE1o x\xE1c nh\u1EADn t\u1EDBi kh\xE1ch.",
          "Theo d\xF5i ch\u1EC9 s\u1ED1 CSAT v\xE0 t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF trong 14 ng\xE0y sau bi\u1EBFn c\u1ED1 \u0111\u1EC3 c\xF3 bi\u1EC7n ph\xE1p ch\u0103m s\xF3c b\u1ED3i \u0111\u1EAFp k\u1ECBp th\u1EDDi.",
          "T\u1ED5 ch\u1EE9c h\u1ECDp Post-mortem li\xEAn ph\xF2ng ban trong v\xF2ng 72 gi\u1EDD tr\xEAn tinh th\u1EA7n t\xECm nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5, kh\xF4ng \u0111\u1ED5 l\u1ED7i c\xE1 nh\xE2n.",
          "Kh\xF3a h\xE0nh \u0111\u1ED9ng ng\u0103n ng\u1EEBa t\xE1i di\u1EC5n t\u1EEB ph\xEDa K\u1EF9 thu\u1EADt v\xE0 c\u1EADp nh\u1EADt th\xEAm k\u1ECBch b\u1EA3n v\xE0o Ma tr\u1EADn c\u1EA3nh b\xE1o."
        ],
        deliverable: "K\u1EBF ho\u1EA1ch Ch\u0103m s\xF3c Ph\u1EE5c h\u1ED3i Kh\xE1ch h\xE0ng v\xE0 Bi\xEAn b\u1EA3n Post-mortem Ng\u0103n ng\u1EEBa T\xE1i di\u1EC5n."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n k\u1EBFt h\u1EE3p khung qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i ADKAR cho c\xE1c \u0111\u1EE3t chuy\u1EC3n \u0111\u1ED5i ch\u1EE7 \u0111\u1ED9ng v\xE0 m\xF4 h\xECnh Incident Command System (ICS) cho \u1EE9ng ph\xF3 s\u1EF1 c\u1ED1 kh\u1EA9n c\u1EA5p.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "X\xE2y Ma tr\u1EADn 4 C\u1EA5p", desc: "Ph\xE2n lo\u1EA1i r\u1EE7i ro, g\u1EAFn ng\u01B0\u1EE1ng k\xEDch ho\u1EA1t v\xE0 ph\xE2n quy\u1EC1n ch\u1EC9 huy War-room." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Chu\u1EA9n h\xF3a Th\xF4ng \u0111i\u1EC7p", desc: "So\u1EA1n s\u1EB5n Holding Statements 15 ph\xFAt v\xE0 k\u1ECBch b\u1EA3n \u0111i\u1EC1u h\u01B0\u1EDBng IVR/Bot." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Change Readiness", desc: "\xC1p d\u1EE5ng quy tr\xECnh \u0111\xE1nh gi\xE1 t\xE1c \u0111\u1ED9ng v\xE0 \u0111\xE0o t\u1EA1o tr\u01B0\u1EDBc m\u1ECDi thay \u0111\u1ED5i ch\xEDnh s\xE1ch." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Di\u1EC5n t\u1EADp & Th\u1EF1c chi\u1EBFn", desc: "T\u1ED5 ch\u1EE9c Fire Drill \u0111\u1ECBnh k\u1EF3, k\xEDch ho\u1EA1t \u1EE9ng ph\xF3 t\u1EE9c th\xEC khi t\u0103ng t\u1EA3i 20x." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Ph\u1EE5c h\u1ED3i & Post-mortem", desc: "D\u1ECDn d\u1EB9p t\u1ED3n \u0111\u1ECDng, ch\u0103m s\xF3c b\xF9 \u0111\u1EAFp kh\xE1ch h\xE0ng v\xE0 chu\u1EA9n h\xF3a c\u1EA3i ti\u1EBFn g\u1ED1c." }
      ],
      outro: 'Nguy\xEAn t\u1EAFc \u0111i\u1EC1u h\xE0nh xuy\xEAn su\u1ED1t: "Ph\xE1t ng\xF4n nhanh b\u1EB1ng s\u1EF1 th\u1EADt \u2013 B\u1EA3o v\u1EC7 kh\xE1ch h\xE0ng tr\u01B0\u1EDBc \u2013 Truy t\xECm nguy\xEAn nh\xE2n k\u1EF9 thu\u1EADt sau".'
    },
    metrics: {
      intro: "N\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i v\xE0 \u1EE9ng ph\xF3 kh\u1EE7ng ho\u1EA3ng \u0111\u01B0\u1EE3c \u0111o b\u1EB1ng t\u1ED1c \u0111\u1ED9 ph\u1EA3n \u1EE9ng, kh\u1EA3 n\u0103ng h\u1EA5p th\u1EE5 t\u1EA3i v\xE0 s\u1EF1 an to\xE0n th\u01B0\u01A1ng hi\u1EC7u.",
      table: [
        { category: "T\u1ED1c \u0111\u1ED9 Ph\xE1t h\xE0nh Th\xF4ng \u0111i\u1EC7p", indicators: "\u2264 15 ph\xFAt th\u1ED1ng nh\u1EA5t v\xE0 ban h\xE0nh Holding Statements \u0111a k\xEAnh" },
        { category: "Kh\u1EA3 n\u0103ng H\u1EA5p th\u1EE5 Qu\xE1 t\u1EA3i", indicators: "Gi\u1EA3i t\u1ECFa t\u1EE9c th\u1EDDi \xE1p l\u1EF1c ngh\u1EBDn t\u1ED5ng \u0111\xE0i t\u0103ng \u0111\u1ED9t bi\u1EBFn 20 l\u1EA7n" },
        { category: "An to\xE0n \u0110\u1ED5i Ch\xEDnh s\xE1ch", indicators: "100% \u0111\u1EE3t thay \u0111\u1ED5i ch\xEDnh s\xE1ch m\u01B0\u1EE3t m\xE0, 0 s\u1EF1 c\u1ED1 truy\u1EC1n th\xF4ng" },
        { category: "\u0110\u1ED9 ph\u1EE7 Chu\u1EA9n b\u1ECB Tuy\u1EBFn \u0111\u1EA7u", indicators: "100% Agent c\u1EADp nh\u1EADt Flash Card & k\u1ECBch b\u1EA3n tr\u01B0\u1EDBc gi\u1EDD thay \u0111\u1ED5i" },
        { category: "Th\u1EDDi gian D\u1ECDn T\u1ED3n \u0111\u1ECDng", indicators: "Kh\xF4i ph\u1EE5c SLA b\xECnh th\u01B0\u1EDDng trong v\xF2ng < 24\u201348 gi\u1EDD sau s\u1EF1 c\u1ED1" },
        { category: "T\u1EF7 l\u1EC7 Gi\u1EEF ni\u1EC1m tin Sau s\u1EF1 c\u1ED1", indicators: "\u2265 90% kh\xE1ch h\xE0ng b\u1ECB \u1EA3nh h\u01B0\u1EDFng ch\u1EA5p nh\u1EADn l\u1EDDi gi\u1EA3i th\xEDch & \u1EDF l\u1EA1i" },
        { category: "T\u1EA7n su\u1EA5t Di\u1EC5n t\u1EADp S\u1EB5n s\xE0ng", indicators: "100% \u0111\u1ED9i qu\u1EA3n l\xFD qua di\u1EC5n t\u1EADp Fire Drill \u0111\u1ECBnh k\u1EF3 h\xE0ng qu\xFD" }
      ],
      outro: "M\u1ED7i \u0111\u1EE3t bi\u1EBFn \u0111\u1ED9ng ho\u1EB7c di\u1EC5n t\u1EADp \u0111\u1EC1u \u0111\u01B0\u1EE3c b\u1EA5m gi\u1EDD chu\u1EA9n x\xE1c t\u1EEBng c\u1ED9t m\u1ED1c v\xE0 l\u01B0u h\u1ED3 s\u01A1 \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c \u1EE9ng ph\xF3 kh\u1ED1i."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB Thay \u0111\u1ED5i D\u1ECBch v\u1EE5 \u0111\u1EE9ng m\u0169i ch\u1ECBu s\xE0o trong c\xE1c th\u1EDDi kh\u1EAFc nh\u1EA1y c\u1EA3m nh\u1EA5t c\u1EE7a d\u1ECBch v\u1EE5, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Thi\u1EBFt k\u1EBF khung \u1EE9ng ph\xF3", desc: "X\xE2y d\u1EF1ng Ma tr\u1EADn c\u1EA3nh b\xE1o 4 c\u1EA5p \u0111\u1ED9 v\xE0 b\u1ED9 quy chu\u1EA9n Change Readiness to\xE0n kh\u1ED1i." },
        { role: "\u0110i\u1EC1u ph\u1ED1i ph\xE1t ng\xF4n", desc: "L\xE0m \u0111\u1EA7u m\u1ED1i ch\u1ED1t th\xF4ng \u0111i\u1EC7p trong 15 ph\xFAt gi\u1EEFa CSKH, PR, Ph\xE1p ch\u1EBF v\xE0 Ban Gi\xE1m \u0111\u1ED1c." },
        { role: "Ch\u1EC9 huy gi\u1EA3i t\u1ECFa t\u1EA3i", desc: "K\xEDch ho\u1EA1t Smart IVR, Bot th\xF4ng b\xE1o v\xE0 huy \u0111\u1ED9ng l\u1EF1c l\u01B0\u1EE3ng \u1EE9ng c\u1EE9u khi l\u01B0u l\u01B0\u1EE3ng t\u0103ng 20x." },
        { role: "Ki\u1EC3m so\xE1t thay \u0111\u1ED5i", desc: "Th\u1EA9m \u0111\u1ECBnh t\xE1c \u0111\u1ED9ng CSKH c\u1EE7a c\xE1c d\u1EF1 \xE1n s\u1EA3n ph\u1EA9m/ch\xEDnh s\xE1ch m\u1EDBi tr\u01B0\u1EDBc khi ban h\xE0nh." },
        { role: "Ch\u1ED7 d\u1EF1a tuy\u1EBFn \u0111\u1EA7u", desc: "Tr\u1EF1c ti\u1EBFp \u1ED5n \u0111\u1ECBnh t\xE2m l\xFD, trao quy\u1EC1n x\u1EED l\xFD v\xE0 b\u1EA3o v\u1EC7 tinh th\u1EA7n \u0111\u1ED9i ng\u0169 Agent trong t\xE2m b\xE3o." },
        { role: "D\u1EABn d\u1EAFt di\u1EC5n t\u1EADp", desc: "T\u1ED5 ch\u1EE9c c\xE1c \u0111\u1EE3t Fire Drill s\xE1t th\u1EF1c t\u1EBF nh\u1EB1m duy tr\xEC tr\u1EA1ng th\xE1i s\u1EB5n s\xE0ng chi\u1EBFn \u0111\u1EA5u cao." },
        { role: "T\u1ED5ng k\u1EBFt c\u1EA3i ti\u1EBFn", desc: "Ch\u1EE7 tr\xEC h\u1ECDp Post-mortem li\xEAn ph\xF2ng ban bi\u1EBFn m\u1ECDi b\xE0i h\u1ECDc bi\u1EBFn \u0111\u1ED9ng th\xE0nh khi\xEAn ch\u1EAFn m\u1EDBi." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i v\xE0 kh\u1EE7ng ho\u1EA3ng gi\xFAp doanh nghi\u1EC7p \u0111\u1EE9ng v\u1EEFng v\xE0 th\u1EADm ch\xED ghi \u0111i\u1EC3m ni\u1EC1m tin ngay gi\u1EEFa bi\u1EBFn c\u1ED1:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "H\xECnh th\xE0nh ph\u1EA3n x\u1EA1 ph\u1ED1i h\u1EE3p nh\u1ECBp nh\xE0ng gi\u1EEFa CSKH, K\u1EF9 thu\u1EADt v\xE0 Truy\u1EC1n th\xF4ng trong \xE1p l\u1EF1c cao." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Kh\xF4ng c\xF2n c\u1EA3nh t\u1ED5ng \u0111\xE0i s\u1EADp d\xE2y chuy\u1EC1n khi t\u1EA3i t\u0103ng 20 l\u1EA7n; thay \u0111\u1ED5i ch\xEDnh s\xE1ch \xEAm m\u01B0\u1EE3t 100%." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Nh\xE2n vi\xEAn kh\xF4ng b\u1ECB b\u1ECF r\u01A1i tr\u01B0\u1EDBc kh\xE1ch h\xE0ng b\u1EE9c x\xFAc; lu\xF4n c\xF3 k\u1ECBch b\u1EA3n v\xE0 ch\u1EC9 huy \u0111\u1ED3ng h\xE0nh." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "C\xF4ng c\u1EE5 IVR, Chatbot v\xE0 Auto-merge ticket tr\u1EDF th\xE0nh van x\u1EA3 \xE1p hi\u1EC7u qu\u1EA3 ch\u1EC9 sau v\xE0i ph\xFAt k\xEDch ho\u1EA1t." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "\u0110\u01B0\u1EE3c th\xF4ng tin k\u1ECBp th\u1EDDi, trung th\u1EF1c v\xE0 b\u1EA3o v\u1EC7 quy\u1EC1n l\u1EE3i th\u1ECFa \u0111\xE1ng thay v\xEC ch\u1EDD \u0111\u1EE3i trong m\xF9 m\u1EDD." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "B\u1EA3o v\u1EC7 tuy\u1EC7t \u0111\u1ED1i uy t\xEDn th\u01B0\u01A1ng hi\u1EC7u, ng\u0103n ch\u1EB7n kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng ngay t\u1EEB m\u1EA7m m\u1ED1ng." }
      ],
      outro: "Khung qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i v\xE0 kh\u1EE7ng ho\u1EA3ng 4 c\u1EA5p \u0111\u1ED9 ti\u1EBFp t\u1EE5c l\xE0 chu\u1EA9n m\u1EF1c an to\xE0n v\u1EADn h\xE0nh b\u1EAFt bu\u1ED9c c\u1EE7a kh\u1ED1i d\u1ECBch v\u1EE5."
    },
    philosophy: {
      paragraphs: [
        "Kh\u1EE7ng ho\u1EA3ng kh\xF4ng t\u1EA1o ra s\u1EF1 y\u1EBFu k\xE9m \u2014 n\xF3 ch\u1EC9 ph\u01A1i b\xE0y nh\u1EEFng l\u1ED7 h\u1ED5ng chu\u1EA9n b\u1ECB v\u1ED1n \u0111\xE3 t\u1ED3n t\u1EA1i t\u1EEB tr\u01B0\u1EDBc. Khi doanh nghi\u1EC7p \u0111\u1EE3i \u0111\u1EBFn l\xFAc t\u1ED5ng \u0111\xE0i n\u1ED5 tung m\u1EDBi b\u1EAFt \u0111\u1EA7u h\u1ECDp b\xE0n xem n\xEAn n\xF3i g\xEC v\u1EDBi kh\xE1ch h\xE0ng, m\u1ECDi n\u1ED7 l\u1EF1c l\xFAc \u0111\xF3 \u0111\u1EC1u \u0111\xE3 mu\u1ED9n.",
        "Trong bi\u1EBFn \u0111\u1ED9ng, s\u1EF1 im l\u1EB7ng l\xE0 li\u1EC1u thu\u1ED1c \u0111\u1ED9c gi\u1EBFt ch\u1EBFt ni\u1EC1m tin nhanh nh\u1EA5t. M\u1ED9t th\xF4ng \u0111i\u1EC7p ch\xE2n th\xE0nh, th\u1ED1ng nh\u1EA5t \u0111\u01B0\u1EE3c ph\xE1t ra trong 15 ph\xFAt \u0111\u1EA7u ti\xEAn c\xF3 gi\xE1 tr\u1ECB tr\u1EA5n an g\u1EA5p tr\u0103m l\u1EA7n nh\u1EEFng l\u1EDDi gi\u1EA3i th\xEDch mu\u1ED9n m\xE0ng sau hai ng\xE0y.",
        "Chu\u1EA9n b\u1ECB k\u1EF9 l\u01B0\u1EE1ng trong nh\u1EEFng ng\xE0y b\xECnh y\xEAn ch\xEDnh l\xE0 c\xE1ch t\u1ED1t nh\u1EA5t \u0111\u1EC3 b\xECnh t\u0129nh d\u1EABn d\u1EAFt \u0111\u1ED9i ng\u0169 \u0111i qua m\u1ECDi c\u01A1n b\xE3o l\u1EDBn."
      ],
      coreMessage: "Ch\u1EE7 \u0111\u1ED9ng th\xEDch \u1EE9ng, th\xF4ng tin minh b\u1EA1ch, bi\u1EBFn \u0111\u1ED5i th\xE0nh c\xF4ng."
    }
  }
};

// src/data/projectSpecs/cxSpecs.ts
var CX_SPECS = {
  p3_1: {
    subtitleEn: "End-to-End Customer Journey Mapping & Touchpoint Experience Design",
    tagline: "B\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh 6 giai \u0111o\u1EA1n \u2013 Ph\xE2n t\xEDch c\u1EA3m x\xFAc AI \u2013 X\xF3a b\u1ECF l\u1EB7p th\xF4ng tin \u2013 N\xE2ng t\u1EA7m tr\u1EA3i nghi\u1EC7m 5 sao.",
    overview: [
      "Thi\u1EBFt k\u1EBF h\xE0nh tr\xECnh v\xE0 n\xE2ng cao tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng l\xE0 d\u1EF1 \xE1n ki\u1EBFn tr\xFAc l\u1EA1i to\xE0n b\u1ED9 b\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh kh\xE1ch h\xE0ng (Customer Journey Map - CJM) ph\u1EE5c v\u1EE5 h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng tr\xEAn h\u1EC7 sinh th\xE1i \u0111a d\u1ECBch v\u1EE5, k\u1EBFt n\u1ED1i li\u1EC1n m\u1EA1ch c\xE1c \u0111i\u1EC3m ch\u1EA1m v\u1ED1n b\u1ECB \u0111\u1EE9t g\xE3y t\u1EEB nh\u1EADn bi\u1EBFt, \u0111\u0103ng k\xFD, giao d\u1ECBch, h\u1ED7 tr\u1EE3 \u0111\u1EBFn duy tr\xEC g\u1EAFn b\xF3.",
      "Kh\xE1c v\u1EDBi c\xE1ch l\xE0m CJM ch\u1EC9 v\u1EBD tr\xEAn b\u1EA3ng gi\u1EA5y r\u1ED3i c\u1EA5t t\u1EE7, d\u1EF1 \xE1n bi\u1EBFn b\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh th\xE0nh h\u1EC7 th\u1ED1ng \u0111i\u1EC1u h\xE0nh s\u1ED1ng \u0111\u1ED9ng: g\u1EAFn ch\u1EC9 s\u1ED1 s\u1EE9c kh\u1ECFe t\u1EA1i t\u1EEBng \u0111i\u1EC3m ch\u1EA1m, \u1EE9ng d\u1EE5ng AI Sentiment Analytics nh\u1EADn di\u1EC7n s\u1EDBm c\u1EA3m x\xFAc ti\xEAu c\u1EF1c theo th\u1EDDi gian th\u1EF1c v\xE0 k\xEDch ho\u1EA1t quy tr\xECnh Closed-Loop c\u1EE9u v\xE3n kh\xE1ch h\xE0ng b\u1EA5t m\xE3n (Detractor) trong v\xF2ng 15 ph\xFAt.",
      'V\u1EDBi vai tr\xF2 Ki\u1EBFn tr\xFAc s\u01B0 & Tr\u01B0\u1EDFng nh\xF3m Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng, tr\u1ECDng t\xE2m l\xE0 \u0111\u1EE9ng \u1EDF \u0111\xF4i m\u1EAFt c\u1EE7a kh\xE1ch h\xE0ng \u0111\u1EC3 lo\u1EA1i b\u1ECF 100% t\xECnh tr\u1EA1ng l\u1EB7p l\u1EA1i th\xF4ng tin khi chuy\u1EC3n k\xEAnh, x\u1EED l\xFD t\u1EADn g\u1ED1c c\xE1c "Kho\u1EA3nh kh\u1EAFc s\u1EF1 th\u1EADt" (Moments of Truth) v\xE0 \u0111\u01B0a ch\u1EC9 s\u1ED1 h\xE0i l\xF2ng chung CSAT v\u01B0\u1EE3t m\u1ED1c 96.5%.'
    ],
    context: {
      intro: "Khi s\u1EA3n ph\u1EA9m ph\xE1t tri\u1EC3n nhi\u1EC1u t\xEDnh n\u0103ng v\xE0 m\u1EDF r\u1ED9ng qua nhi\u1EC1u ph\xF2ng ban v\u1EADn h\xE0nh \u0111\u1ED9c l\u1EADp, h\xE0nh tr\xECnh tr\u1EA3i nghi\u1EC7m c\u1EE7a kh\xE1ch h\xE0ng b\u1ED9c l\u1ED9 7 v\u1EBFt n\u1EE9t nghi\xEAm tr\u1ECDng:",
      challenges: [
        "M\u1ED7i ph\xF2ng ban (Marketing, Product, V\u1EADn h\xE0nh, CSKH) ch\u1EC9 t\u1ED1i \u01B0u ph\u1EA7n vi\u1EC7c c\u1EE7a m\xECnh khi\u1EBFn h\xE0nh tr\xECnh t\u1ED5ng th\u1EC3 c\u1EE7a kh\xE1ch h\xE0ng b\u1ECB r\u1EDDi r\u1EA1c v\xE0 m\xE2u thu\u1EABn th\xF4ng \u0111i\u1EC7p.",
        "Kh\xE1ch h\xE0ng g\u1EB7p l\u1ED7i tr\xEAn App nh\u01B0ng khi chuy\u1EC3n sang Chat ho\u1EB7c Hotline l\u1EA1i ph\u1EA3i khai b\xE1o l\u1EA1i to\xE0n b\u1ED9 th\xF4ng tin, m\xE3 giao d\u1ECBch v\xE0 \u1EA3nh ch\u1EE5p m\xE0n h\xECnh.",
        "Thi\u1EBFu c\u01A1 ch\u1EBF l\u1EAFng nghe ti\u1EBFng n\xF3i kh\xE1ch h\xE0ng (VoC) theo th\u1EDDi gian th\u1EF1c t\u1EA1i c\xE1c \u0111i\u1EC3m ch\u1EA1m nh\u1EA1y c\u1EA3m nh\u01B0 x\xE1c th\u1EF1c t\xE0i kho\u1EA3n hay ho\xE0n ti\u1EC1n ch\u1EADm.",
        "C\xE1c \u0111i\u1EC3m ch\u1EA1m th\u1EA5t v\u1ECDng nh\u1EA5t (Pain-points) ch\u01B0a \u0111\u01B0\u1EE3c x\u1EBFp h\u1EA1ng theo m\u1EE9c \u0111\u1ED9 g\xE2y r\u1EDDi b\u1ECF \u0111\u1EC3 \u01B0u ti\xEAn ngu\u1ED3n l\u1EF1c th\xE1o g\u1EE1.",
        "Kh\xE1ch h\xE0ng b\u1EA5t m\xE3n gay g\u1EAFt (Detractor) kh\xF4ng \u0111\u01B0\u1EE3c ph\xE1t hi\u1EC7n v\xE0 can thi\u1EC7p k\u1ECBp th\u1EDDi tr\u01B0\u1EDBc khi h\u1ECD lan t\u1ECFa \u0111\xE1nh gi\xE1 ti\xEAu c\u1EF1c ra m\u1EA1ng x\xE3 h\u1ED9i.",
        "Tr\u1EA3i nghi\u1EC7m gi\u1EEFa kh\xE1ch h\xE0ng m\u1EDBi, kh\xE1ch h\xE0ng ph\u1ED5 th\xF4ng v\xE0 kh\xE1ch h\xE0ng trung th\xE0nh (VIP) gi\u1ED1ng h\u1EC7t nhau, thi\u1EBFu s\u1EF1 c\xE1 nh\xE2n h\xF3a.",
        "C\xE1c ph\xF2ng ban thi\u1EBFu m\u1ED9t ng\xF4n ng\u1EEF chung v\xE0 b\u1ED9 ch\u1EC9 s\u1ED1 tr\u1EA3i nghi\u1EC7m th\u1ED1ng nh\u1EA5t \u0111\u1EC3 c\xF9ng ch\u1ECBu tr\xE1ch nhi\u1EC7m c\u1EA3i thi\u1EC7n h\xE0nh tr\xECnh kh\xE1ch h\xE0ng."
      ],
      challengeTitles: [
        "\u0110i\u1EC3m ch\u1EA1m r\u1EDDi r\u1EA1c",
        "L\u1EB7p l\u1EA1i th\xF4ng tin",
        "Thi\u1EBFu l\u1EAFng nghe th\u1EF1c",
        "M\xF9 \u0111i\u1EC3m \u0111au ch\xEDnh",
        "Ch\u1EADm c\u1EE9u Detractor",
        "Thi\u1EBFu c\xE1 nh\xE2n h\xF3a",
        "Kho\u1EA3ng tr\u1ED1ng CX chung"
      ],
      conclusion: "C\u1EA7n thi\u1EBFt k\u1EBF l\u1EA1i B\u1EA3n \u0111\u1ED3 H\xE0nh tr\xECnh Kh\xE1ch h\xE0ng 6 giai \u0111o\u1EA1n th\u1ED1ng nh\u1EA5t to\xE0n c\xF4ng ty, k\u1EBFt h\u1EE3p AI ph\xE2n t\xEDch c\u1EA3m x\xFAc v\xE0 quy tr\xECnh ph\u1EA3n h\u1ED3i Closed-Loop 15 ph\xFAt."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu ki\u1EBFn tr\xFAc h\xE0nh tr\xECnh",
        items: [
          "Thi\u1EBFt k\u1EBF ho\xE0n ch\u1EC9nh B\u1EA3n \u0111\u1ED3 H\xE0nh tr\xECnh Kh\xE1ch h\xE0ng (CJM) 6 giai \u0111o\u1EA1n bao ph\u1EE7 100% \u0111i\u1EC3m ch\u1EA1m s\u1ED1 v\xE0 con ng\u01B0\u1EDDi.",
          'X\xE1c \u0111\u1ECBnh r\xF5 to\xE0n b\u1ED9 c\xE1c "Kho\u1EA3nh kh\u1EAFc s\u1EF1 th\u1EADt" (Moments of Truth) t\xE1c \u0111\u1ED9ng m\u1EA1nh nh\u1EA5t t\u1EDBi ni\u1EC1m tin th\u01B0\u01A1ng hi\u1EC7u.',
          "Chu\u1EA9n h\xF3a lu\u1ED3ng truy\u1EC1n ng\u1EEF c\u1EA3nh xuy\xEAn su\u1ED1t, x\xF3a b\u1ECF 100% vi\u1EC7c kh\xE1ch ph\u1EA3i l\u1EB7p l\u1EA1i th\xF4ng tin khi \u0111\u1ED5i k\xEAnh."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu th\u1EA5u c\u1EA3m & c\u1EE9u v\xE3n",
        items: [
          "T\xEDch h\u1EE3p c\xF4ng ngh\u1EC7 AI Sentiment Analytics ph\xE2n t\xEDch c\u1EA3m x\xFAc v\u0103n b\u1EA3n v\xE0 l\u1EDDi tho\u1EA1i theo th\u1EDDi gian th\u1EF1c.",
          "V\u1EADn h\xE0nh quy tr\xECnh Closed-Loop ti\u1EBFp c\u1EADn v\xE0 c\u1EE9u v\xE3n th\xE0nh c\xF4ng \u2265 85% kh\xE1ch h\xE0ng Detractor trong v\xF2ng 15 ph\xFAt.",
          "C\xE1 nh\xE2n h\xF3a h\xE0nh tr\xECnh ti\u1EBFp \u0111\xF3n v\xE0 \u01B0u ti\xEAn h\u1ED7 tr\u1EE3 ri\xEAng cho ph\xE2n kh\xFAc kh\xE1ch h\xE0ng tr\u1ECDng \u0111i\u1EC3m."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ch\u1EC9 s\u1ED1 & v\u0103n h\xF3a CX",
        items: [
          "N\xE2ng ch\u1EC9 s\u1ED1 h\xE0i l\xF2ng CSAT chung to\xE0n h\u1EC7 th\u1ED1ng \u0111\u1EA1t > 96.5% v\xE0 c\u1EA3i thi\u1EC7n m\u1EA1nh ch\u1EC9 s\u1ED1 N\u1ED7 l\u1EF1c Kh\xE1ch h\xE0ng (CES).",
          "\u0110\u01B0a CJM tr\u1EDF th\xE0nh t\xE0i li\u1EC7u tham chi\u1EBFu chung gi\u1EEFa CSKH, Product, Marketing v\xE0 V\u1EADn h\xE0nh trong m\u1ECDi bu\u1ED5i r\xE0 so\xE1t tu\u1EA7n.",
          "Thi\u1EBFt l\u1EADp nh\u1ECBp \u0111i\u1EC7u c\u1EA3i ti\u1EBFn \u0111i\u1EC3m ch\u1EA1m \u0111\u1ECBnh k\u1EF3 h\xE0ng th\xE1ng g\u1EAFn v\u1EDBi m\u1EE5c ti\xEAu gi\u1EEF ch\xE2n kh\xE1ch h\xE0ng d\xE0i h\u1EA1n."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Nghi\xEAn c\u1EE9u th\u1EF1c \u0111\u1ECBa & l\u1EADp B\u1EA3n \u0111\u1ED3 Hi\u1EC7n tr\u1EA1ng H\xE0nh tr\xECnh 6 giai \u0111o\u1EA1n",
        intro: "Nh\xECn l\u1EA1i to\xE0n b\u1ED9 tr\u1EA3i nghi\u1EC7m qua l\u0103ng k\xEDnh th\u1EF1c t\u1EBF c\u1EE7a ng\u01B0\u1EDDi d\xF9ng cu\u1ED1i thay v\xEC gi\u1EA3 \u0111\u1ECBnh n\u1ED9i b\u1ED9.",
        tasks: [
          "T\u1ED5 ch\u1EE9c ph\u1ECFng v\u1EA5n s\xE2u kh\xE1ch h\xE0ng (User Interviews), nghe l\u1EA1i cu\u1ED9c g\u1ECDi khi\u1EBFu n\u1EA1i v\xE0 \u0111\u1ECDc nh\u1EADt k\xFD chat \u0111\u1EC3 ghi l\u1EA1i h\xE0nh tr\xECnh th\u1EF1c.",
          "Ph\xE2n r\xE3 h\xE0nh tr\xECnh th\xE0nh 6 giai \u0111o\u1EA1n chu\u1EA9n: Nh\u1EADn bi\u1EBFt \u2192 \u0110\u0103ng k\xFD/Onboarding \u2192 S\u1EED d\u1EE5ng/Giao d\u1ECBch \u2192 C\u1EA7n h\u1ED7 tr\u1EE3 \u2192 X\u1EED l\xFD s\u1EF1 c\u1ED1 \u2192 G\u1EAFn b\xF3/Gi\u1EDBi thi\u1EC7u.",
          "L\u1EADp b\u1EA3n \u0111\u1ED3 c\xE1c l\u1EDBp th\xF4ng tin t\u1EA1i t\u1EEBng \u0111i\u1EC3m ch\u1EA1m: H\xE0nh \u0111\u1ED9ng kh\xE1ch h\xE0ng \u2013 C\u1EA3m x\xFAc \u2013 K\u1EF3 v\u1ECDng \u2013 \u0110i\u1EC3m \u0111au \u2013 H\u1EC7 th\u1ED1ng n\u1ED9i b\u1ED9 x\u1EED l\xFD ph\xEDa sau (Backstage).",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra tr\u1EA3i nghi\u1EC7m ch\xE9o (Cross-channel Mystery Journey) \u0111\u1EC3 ph\xE1t hi\u1EC7n \u0111\u1ED9 v\xEAnh th\xF4ng tin gi\u1EEFa App, Web v\xE0 T\u1ED5ng \u0111\xE0i.",
          "L\u1EADp danh s\xE1ch 20 \u0111i\u1EC3m g\xE3y (Friction Points) g\xE2y m\u1EA5t kh\xE1ch h\xE0ng l\u1EDBn nh\u1EA5t \u0111\u1EC3 \u0111\u01B0a v\xE0o l\u1ED9 tr\xECnh t\xE1i thi\u1EBFt k\u1EBF."
        ],
        deliverable: "B\u1EA3n \u0111\u1ED3 Hi\u1EC7n tr\u1EA1ng CJM 6 giai \u0111o\u1EA1n v\xE0 B\xE1o c\xE1o 20 \u0110i\u1EC3m \u0111au Tr\u1EA3i nghi\u1EC7m \u01AFu ti\xEAn."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "T\xE1i thi\u1EBFt k\u1EBF h\xE0nh tr\xECnh kh\xF4ng ma s\xE1t (Frictionless Future-State CJM)",
        intro: "Lo\u1EA1i b\u1ECF c\xE1c b\u01B0\u1EDBc th\u1EEBa, \u0111\u1ED3ng b\u1ED9 th\xF4ng \u0111i\u1EC7p v\xE0 bi\u1EBFn nh\u1EEFng \u0111i\u1EC3m ch\u1EA1m d\u1EC5 g\xE2y \u1EE9c ch\u1EBF th\xE0nh kho\u1EA3nh kh\u1EAFc ghi \u0111i\u1EC3m.",
        tasks: [
          "T\u1ED5 ch\u1EE9c Workshop \u0111\u1ED3ng ki\u1EBFn t\u1EA1o (Co-creation) v\u1EDBi Product, Design, V\u1EADn h\xE0nh v\xE0 CSKH \u0111\u1EC3 v\u1EBD l\u1EA1i CJM t\u01B0\u01A1ng lai.",
          "Thi\u1EBFt k\u1EBF lu\u1ED3ng t\u1EF1 \u0111\u1ED9ng truy\u1EC1n m\xE3 \u0111\u1ECBnh danh phi\xEAn, l\u1ECBch s\u1EED thao t\xE1c l\u1ED7i tr\xEAn App v\xE0 n\u1ED9i dung chat tr\u01B0\u1EDBc \u0111\xF3 sang m\xE0n h\xECnh Agent.",
          "Bi\u1EBFn c\xE1c \u0111i\u1EC3m ch\u1EA1m b\u1EAFt bu\u1ED9c (nh\u01B0 th\xF4ng b\xE1o ch\u1EDD duy\u1EC7t, t\u1EEB ch\u1ED1i giao d\u1ECBch, l\u1ED7i m\u1EA1ng) th\xE0nh h\u01B0\u1EDBng d\u1EABn r\xF5 r\xE0ng k\xE8m gi\u1EA3i ph\xE1p thay th\u1EBF ngay.",
          'T\u1EA1o "Kho\u1EA3nh kh\u1EAFc b\u1EA5t ng\u1EDD t\xEDch c\u1EF1c" (Wow Moments) t\u1EA1i c\xE1c m\u1ED1c quan tr\u1ECDng nh\u01B0 giao d\u1ECBch \u0111\u1EA7u ti\xEAn, sinh nh\u1EADt ho\u1EB7c l\u1EDDi xin l\u1ED7i khi tr\u1EC5 h\u1EB9n.',
          "\u0110\u01A1n gi\u1EA3n h\xF3a ng\xF4n ng\u1EEF th\xF4ng b\xE1o h\u1EC7 th\u1ED1ng cho d\u1EC5 hi\u1EC3u, lo\u1EA1i b\u1ECF m\xE3 l\u1ED7i k\u1EF9 thu\u1EADt kh\xF4 khan."
        ],
        note: 'M\u1ECDi m\xE0n h\xECnh giao d\u1ECBch tr\u1ECDng y\u1EBFu \u0111\u1EC1u \u0111\u01B0\u1EE3c b\u1ED5 sung lu\u1ED3ng "H\u1ED7 tr\u1EE3 ng\u1EEF c\u1EA3nh 1 ch\u1EA1m" d\u1EABn th\u1EB3ng t\u1EDBi \u0111\xFAng gi\u1EA3i ph\xE1p.',
        deliverable: "B\u1EA3n thi\u1EBFt k\u1EBF Future-State CJM v\xE0 B\u1ED9 quy chu\u1EA9n Truy\u1EC1n ng\u1EEF c\u1EA3nh Xuy\xEAn k\xEAnh (Zero-Repeat Context)."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Tri\u1EC3n khai AI Sentiment Analytics nh\u1EADn di\u1EC7n c\u1EA3m x\xFAc th\u1EDDi gian th\u1EF1c",
        intro: "Ch\u1EE7 \u0111\u1ED9ng l\u1EAFng nghe m\u1EA1ch c\u1EA3m x\xFAc c\u1EE7a h\xE0ng ch\u1EE5c ngh\xECn t\u01B0\u01A1ng t\xE1c m\u1ED7i ng\xE0y \u0111\u1EC3 ph\xE1t hi\u1EC7n b\u1EA5t \u1ED5n ngay l\u1EADp t\u1EE9c.",
        tasks: [
          "T\xEDch h\u1EE3p m\xF4 h\xECnh AI ph\xE2n t\xEDch s\u1EAFc th\xE1i ng\xF4n ng\u1EEF ti\u1EBFng Vi\u1EC7t (Text & Speech Sentiment) tr\xEAn h\u1EC7 th\u1ED1ng Chat, Call, Social v\xE0 App Review.",
          "Thi\u1EBFt l\u1EADp t\u1EEB \u0111i\u1EC3n d\u1EA5u hi\u1EC7u c\u1EA3nh b\xE1o s\u1EDBm: t\u1EEB ng\u1EEF gi\u1EADn d\u1EEF, c\xE2u h\u1ECFi l\u1EB7p l\u1EA1i nhi\u1EC1u l\u1EA7n, \xE2m l\u01B0\u1EE3ng cao b\u1EA5t th\u01B0\u1EDDng ho\u1EB7c \u0111e d\u1ECDa khi\u1EBFu n\u1EA1i.",
          "Hi\u1EC3n th\u1ECB thanh tr\u1EA1ng th\xE1i c\u1EA3m x\xFAc kh\xE1ch h\xE0ng theo th\u1EDDi gian th\u1EF1c ngay tr\xEAn m\xE0n h\xECnh l\xE0m vi\u1EC7c c\u1EE7a Agent v\xE0 Supervisor.",
          "K\xEDch ho\u1EA1t c\u1EA3nh b\xE1o n\xF3ng t\u1EE9c th\xEC cho Qu\u1EA3n l\xFD ca khi ph\xE1t hi\u1EC7n cu\u1ED9c h\u1ED9i tho\u1EA1i chuy\u1EC3n sang tr\u1EA1ng th\xE1i \u0110\u1ECF (High Anger/Churn Risk).",
          "Ph\xE2n t\xEDch b\u1EA3n \u0111\u1ED3 nhi\u1EC7t c\u1EA3m x\xFAc (Emotion Heatmap) g\u1EAFn l\xEAn t\u1EEBng b\u01B0\u1EDBc c\u1EE7a CJM \u0111\u1EC3 th\u1EA5y r\xF5 b\u01B0\u1EDBc n\xE0o l\xE0m kh\xE1ch bu\u1ED3n nh\u1EA5t."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng AI Sentiment Analytics Realtime v\xE0 B\u1EA3n \u0111\u1ED3 Nhi\u1EC7t C\u1EA3m x\xFAc H\xE0nh tr\xECnh."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "V\u1EADn h\xE0nh quy tr\xECnh Closed-Loop c\u1EE9u v\xE3n Detractor trong 15 ph\xFAt",
        intro: "Bi\u1EBFn kh\xE1ch h\xE0ng s\u1EAFp r\u1EDDi b\u1ECF v\xEC tr\u1EA3i nghi\u1EC7m t\u1EC7 th\xE0nh kh\xE1ch h\xE0ng trung th\xE0nh nh\u1EDD ph\u1EA3n \u1EE9ng c\u1EE9u h\u1ED9 th\u1EA7n t\u1ED1c.",
        tasks: [
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng t\u1EF1 \u0111\u1ED9ng \u0111\u1EA9y ngay h\u1ED3 s\u01A1 kh\xE1ch h\xE0ng v\u1EEBa ch\u1EA5m \u0111i\u1EC3m k\xE9m (CSAT 1\u20132 sao, NPS 0\u20136) ho\u1EB7c c\xF3 Sentiment \u0111\u1ECF sang \u0111\u1ED9i Service Recovery.",
          "Quy \u0111\u1ECBnh SLA v\xE0ng: chuy\xEAn vi\xEAn c\u1EA5p cao ph\u1EA3i g\u1ECDi ho\u1EB7c li\xEAn h\u1EC7 l\u1EA1i kh\xE1ch h\xE0ng trong v\xF2ng \u2264 15 ph\xFAt \u0111\u1EC3 l\u1EAFng nghe v\xE0 th\xE1o g\u1EE1.",
          "Trao quy\u1EC1n h\u1EA1n m\u1EE9c \u0111\u1EC1n b\xF9 thi\u1EC7n ch\xED nhanh (Service Recovery Budget) gi\xFAp x\u1EED l\xFD \xEAm \u0111\u1EB9p kh\xF4ng c\u1EA7n ch\u1EDD xin duy\u1EC7t nhi\u1EC1u c\u1EA5p.",
          "Th\u1EF1c hi\u1EC7n cu\u1ED9c g\u1ECDi ki\u1EC3m tra l\u1EA1i sau 48 gi\u1EDD \u0111\u1EC3 b\u1EA3o \u0111\u1EA3m v\u1EA5n \u0111\u1EC1 g\u1ED1c \u0111\xE3 tri\u1EC7t \u0111\u1EC3 v\xE0 kh\xE1ch h\xE0ng h\xE0i l\xF2ng th\u1EF1c s\u1EF1.",
          "Ghi nh\u1EADn nguy\xEAn nh\xE2n g\u1ED1c c\u1EE7a t\u1EEBng ca c\u1EE9u v\xE3n \u0111\u1EC3 kh\xF3a v\xF2ng c\u1EA3i ti\u1EBFn quy tr\xECnh/s\u1EA3n ph\u1EA9m."
        ],
        deliverable: "Quy tr\xECnh Closed-Loop Service Recovery 15 ph\xFAt v\xE0 Ch\xEDnh s\xE1ch Trao quy\u1EC1n X\u1EED l\xFD Thi\u1EC7n ch\xED."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "C\xE1 nh\xE2n h\xF3a h\xE0nh tr\xECnh theo ph\xE2n kh\xFAc gi\xE1 tr\u1ECB & v\xF2ng \u0111\u1EDDi",
        intro: 'Mang l\u1EA1i s\u1EF1 ch\u0103m s\xF3c "may \u0111o" ph\xF9 h\u1EE3p v\u1EDBi m\u1EE9c \u0111\u1ED9 g\u1EAFn b\xF3 v\xE0 nhu c\u1EA7u ri\xEAng c\u1EE7a t\u1EEBng nh\xF3m kh\xE1ch h\xE0ng.',
        tasks: [
          "Ph\xE2n t\xE1ch h\xE0nh tr\xECnh tr\u1EA3i nghi\u1EC7m cho 4 nh\xF3m ch\xEDnh: Ng\u01B0\u1EDDi d\xF9ng m\u1EDBi 30 ng\xE0y \u0111\u1EA7u, Kh\xE1ch ph\u1ED5 th\xF4ng, Kh\xE1ch h\xE0ng VIP/Th\xE2n thi\u1EBFt v\xE0 Kh\xE1ch c\xF3 d\u1EA5u hi\u1EC7u r\u1EDDi b\u1ECF.",
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng \u0111\xF3n ti\u1EBFp VIP (White-glove Care) v\u1EDBi chuy\xEAn vi\xEAn ph\u1EE5 tr\xE1ch ri\xEAng, \u01B0u ti\xEAn h\xE0ng \u0111\u1EE3i 0 gi\xE2y ch\u1EDD.",
          "Thi\u1EBFt k\u1EBF chu\u1ED7i h\u01B0\u1EDBng d\u1EABn ch\u1EE7 \u0111\u1ED9ng (Proactive Onboarding Nudges) cho ng\u01B0\u1EDDi d\xF9ng m\u1EDBi t\u1EA1i nh\u1EEFng b\u01B0\u1EDBc hay v\u01B0\u1EDBng m\u1EAFc.",
          "\u0110\u1ED3ng b\u1ED9 tr\u1EA1ng th\xE1i ph\xE2n kh\xFAc kh\xE1ch h\xE0ng t\u1EEB CRM sang IVR, Livechat v\xE0 m\xE0n h\xECnh giao d\u1ECBch.",
          "\u0110o l\u01B0\u1EDDng \u0111\u1ED9 ch\xEAnh l\u1EC7ch h\xE0i l\xF2ng v\xE0 t\u1EA7n su\u1EA5t s\u1EED d\u1EE5ng gi\u1EEFa c\xE1c ph\xE2n kh\xFAc \u0111\u1EC3 t\u1ED1i \u01B0u ngu\u1ED3n l\u1EF1c ph\u1EE5c v\u1EE5."
        ],
        deliverable: "B\u1ED9 H\xE0nh tr\xECnh C\xE1 nh\xE2n h\xF3a 4 Ph\xE2n kh\xFAc v\xE0 Ch\u01B0\u01A1ng tr\xECnh Ch\u0103m s\xF3c VIP White-glove."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Thi\u1EBFt l\u1EADp H\u1ED9i \u0111\u1ED3ng Qu\u1EA3n tr\u1ECB Tr\u1EA3i nghi\u1EC7m Li\xEAn ph\xF2ng ban (CX Council)",
        intro: "B\u1EA3o \u0111\u1EA3m to\xE0n c\xF4ng ty c\xF9ng nh\xECn m\u1ED9t b\u1EE9c tranh h\xE0nh tr\xECnh v\xE0 ch\u1ECBu tr\xE1ch nhi\u1EC7m chung v\u1EC1 c\u1EA3m x\xFAc kh\xE1ch h\xE0ng.",
        tasks: [
          "Th\xE0nh l\u1EADp CX Council h\u1ECDp \u0111\u1ECBnh k\u1EF3 h\xE0ng th\xE1ng g\u1ED3m \u0111\u1EA1i di\u1EC7n CSKH, Product, Engineering, Marketing, V\u1EADn h\xE0nh v\xE0 T\xE0i ch\xEDnh.",
          "G\u1EAFn ch\u1EC9 s\u1ED1 \u0111i\u1EC3m ch\u1EA1m (Touchpoint CSAT/CES) v\xE0o m\u1EE5c ti\xEAu OKR chung c\u1EE7a c\xE1c \u0111\u1ED9i ng\u0169 Product/V\u1EADn h\xE0nh li\xEAn quan.",
          'T\u1ED5 ch\u1EE9c ch\u01B0\u01A1ng tr\xECnh "Walk in Customer Shoes" \u2014 \u0111\u1ECBnh k\u1EF3 h\xE0ng qu\xFD to\xE0n b\u1ED9 c\u1EA5p qu\u1EA3n l\xFD c\xE1c ph\xF2ng ban c\xF9ng nghe g\u1ECDi th\u1EF1c \u0111\u1ECBa v\u1EDBi CSKH.',
          "\xC1p d\u1EE5ng c\u1ED5ng ki\u1EC3m tra CX Gate: m\u1ECDi t\xEDnh n\u0103ng m\u1EDBi tr\u01B0\u1EDBc khi ra m\u1EAFt ph\u1EA3i ch\u1EE9ng minh kh\xF4ng t\u1EA1o th\xEAm \u0111i\u1EC3m \u0111\u1EE9t g\xE3y tr\xEAn CJM.",
          "C\xF4ng b\u1ED1 b\u1EA3ng tin CX Story h\xE0ng th\xE1ng chia s\u1EBB nh\u1EEFng c\xE2u chuy\u1EC7n kh\xE1ch h\xE0ng \u0111\u01B0\u1EE3c l\u1EAFng nghe v\xE0 c\u1EA3i ti\u1EBFn th\xE0nh c\xF4ng."
        ],
        deliverable: '\u0110i\u1EC1u l\u1EC7 CX Council Li\xEAn ph\xF2ng ban v\xE0 Ch\u01B0\u01A1ng tr\xECnh "Walk in Customer Shoes".'
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng li\xEAn t\u1EE5c s\u1EE9c kh\u1ECFe h\xE0nh tr\xECnh & t\u1ED1i \u01B0u h\xF3a \u0111i\u1EC3m ch\u1EA1m",
        intro: "Theo d\xF5i t\xE1c \u0111\u1ED9ng d\xE0i h\u1EA1n c\u1EE7a c\xE1c c\u1EA3i ti\u1EBFn CJM l\xEAn l\xF2ng trung th\xE0nh v\xE0 doanh thu gi\u1EEF ch\xE2n.",
        tasks: [
          "X\xE2y d\u1EF1ng Dashboard CX Command theo d\xF5i ch\u1EC9 s\u1ED1 CSAT, CES, NPS v\xE0 t\u1EF7 l\u1EC7 li\xEAn h\u1EC7 l\u1EA1i (Repeat Contact Rate) t\u1EA1i t\u1EEBng ch\u1EB7ng trong 6 giai \u0111o\u1EA1n.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m to\xE1n l\u1EA1i to\xE0n b\u1ED9 CJM \u0111\u1ECBnh k\u1EF3 m\u1ED7i 6 th\xE1ng \u0111\u1EC3 c\u1EADp nh\u1EADt c\xE1c s\u1EA3n ph\u1EA9m v\xE0 k\xEAnh t\u01B0\u01A1ng t\xE1c m\u1EDBi.",
          "Ph\xE2n t\xEDch m\u1ED1i t\u01B0\u01A1ng quan gi\u1EEFa \u0111i\u1EC3m tr\u1EA3i nghi\u1EC7m \u1EDF c\xE1c kho\u1EA3nh kh\u1EAFc s\u1EF1 th\u1EADt v\u1EDBi t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n sau 90 ng\xE0y (Retention).",
          "Ch\u1EA1y th\u1EED nghi\u1EC7m A/B cho c\xE1c k\u1ECBch b\u1EA3n c\u1EA3i thi\u1EC7n \u0111i\u1EC3m ch\u1EA1m nh\u1EB1m ch\u1ECDn gi\u1EA3i ph\xE1p mang l\u1EA1i CSAT cao nh\u1EA5t.",
          "L\u1EADp b\xE1o c\xE1o t\u1ED5ng k\u1EBFt gi\xE1 tr\u1ECB kinh doanh c\u1EE7a n\xE2ng c\u1EA5p tr\u1EA3i nghi\u1EC7m g\u1EEDi Ban Gi\xE1m \u0111\u1ED1c."
        ],
        deliverable: "CX Journey Health Dashboard 6 giai \u0111o\u1EA1n v\xE0 B\xE1o c\xE1o T\xE1c \u0111\u1ED9ng Tr\u1EA3i nghi\u1EC7m \u2013 Gi\u1EEF ch\xE2n."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng ph\u01B0\u01A1ng ph\xE1p lu\u1EADn Service Design Thinking (Double Diamond) k\u1EBFt h\u1EE3p \u0111o l\u01B0\u1EDDng VoC \u0111\u1ECBnh l\u01B0\u1EE3ng v\xE0 ph\u1EA3n \u1EE9ng Closed-Loop th\u1EDDi gian th\u1EF1c.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Kh\xE1m ph\xE1 & Th\u1EA5u c\u1EA3m", desc: "Nghi\xEAn c\u1EE9u ng\u01B0\u1EDDi d\xF9ng th\u1EF1c, nghe d\u1EEF li\u1EC7u \u0111a k\xEAnh v\xE0 l\u1EADp b\u1EA3n \u0111\u1ED3 hi\u1EC7n tr\u1EA1ng 6 giai \u0111o\u1EA1n." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "\u0110\u1ECBnh v\u1ECB \u0110i\u1EC3m \u0111au", desc: "Ch\u1EA5m \u0111i\u1EC3m ma s\xE1t t\u1EEBng \u0111i\u1EC3m ch\u1EA1m, ch\u1ECDn 20 \u0111i\u1EC3m ngh\u1EBDn t\xE1c \u0111\u1ED9ng l\u1EDBn nh\u1EA5t." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "\u0110\u1ED3ng ki\u1EBFn t\u1EA1o CJM M\u1EDBi", desc: "C\xF9ng Product/IT thi\u1EBFt k\u1EBF truy\u1EC1n ng\u1EEF c\u1EA3nh kh\xF4ng l\u1EB7p v\xE0 t\xEDch h\u1EE3p AI Sentiment." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Closed-Loop 15 ph\xFAt", desc: "Tri\u1EC3n khai quy tr\xECnh c\u1EE9u v\xE3n Detractor t\u1EE9c th\xEC v\xE0 c\xE1 nh\xE2n h\xF3a VIP Care." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Qu\u1EA3n tr\u1ECB CX Council", desc: "\u0110o l\u01B0\u1EDDng s\u1EE9c kh\u1ECFe t\u1EEBng \u0111i\u1EC3m ch\u1EA1m h\xE0ng tu\u1EA7n v\xE0 c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng ban." }
      ],
      outro: "M\u1ECDi c\u1EA3i ti\u1EBFn tr\xEAn h\xE0nh tr\xECnh \u0111\u1EC1u ph\u1EA3i \u0111\u01B0\u1EE3c ki\u1EC3m ch\u1EE9ng b\u1EB1ng ph\u1EA3n h\u1ED3i th\u1EF1c t\u1EBF c\u1EE7a kh\xE1ch h\xE0ng ch\u1EE9 kh\xF4ng ch\u1EC9 d\u1EF1a v\xE0o c\u1EA3m nh\u1EADn n\u1ED9i b\u1ED9."
    },
    metrics: {
      intro: "Ch\u1EA5t l\u01B0\u1EE3ng thi\u1EBFt k\u1EBF h\xE0nh tr\xECnh \u0111\u01B0\u1EE3c ki\u1EC3m ch\u1EE9ng tr\u1EF1c ti\u1EBFp qua ch\u1EC9 s\u1ED1 c\u1EA3m x\xFAc, n\u1ED7 l\u1EF1c kh\xE1ch h\xE0ng v\xE0 kh\u1EA3 n\u0103ng c\u1EE9u v\xE3n r\u1EDDi b\u1ECF.",
      table: [
        { category: "Ch\u1EC9 s\u1ED1 H\xE0i l\xF2ng Chung", indicators: "CSAT to\xE0n h\u1EC7 th\u1ED1ng v\u01B0\u1EE3t ng\u01B0\u1EE1ng > 96.5% duy tr\xEC \u1ED5n \u0111\u1ECBnh" },
        { category: "Hi\u1EC7u qu\u1EA3 C\u1EE9u v\xE3n Detractor", indicators: "C\u1EE9u v\xE3n th\xE0nh c\xF4ng 85% kh\xE1ch h\xE0ng b\u1EA5t m\xE3n trong v\xF2ng 15 ph\xFAt" },
        { category: "X\xF3a b\u1ECF L\u1EB7p l\u1EA1i Th\xF4ng tin", indicators: "Gi\u1EA3m 100% vi\u1EC7c kh\xE1ch ph\u1EA3i tr\xECnh b\xE0y l\u1EA1i khi chuy\u1EC3n k\xEAnh h\u1ED7 tr\u1EE3" },
        { category: "Ch\u1EC9 s\u1ED1 N\u1ED7 l\u1EF1c Kh\xE1ch h\xE0ng", indicators: "C\u1EA3i thi\u1EC7n \u0111i\u1EC3m CES (Customer Effort Score) l\xEAn \u2265 4.7 / 5.0" },
        { category: "T\u1EF7 l\u1EC7 Li\xEAn h\u1EC7 L\u1EB7p l\u1EA1i", indicators: "Gi\u1EA3m 40% l\u01B0\u1EE3ng kh\xE1ch ph\u1EA3i g\u1ECDi/chat l\u1EA1i l\u1EA7n 2 cho c\xF9ng m\u1ED9t v\u1EA5n \u0111\u1EC1" },
        { category: "\u0110\u1ED9 ph\u1EE7 Gi\xE1m s\xE1t C\u1EA3m x\xFAc", indicators: "100% t\u01B0\u01A1ng t\xE1c Chat/Call/Social \u0111\u01B0\u1EE3c ph\xE2n t\xEDch AI Sentiment" },
        { category: "T\xE1c \u0111\u1ED9ng Trung th\xE0nh NPS", indicators: "T\u0103ng +18 \u0111\u1EBFn +25 \u0111i\u1EC3m NPS r\xF2ng \u1EDF c\xE1c nh\xF3m kh\xE1ch h\xE0ng ch\u1EE7 l\u1EF1c" }
      ],
      outro: "S\u1ED1 li\u1EC7u t\u1EEBng \u0111i\u1EC3m ch\u1EA1m tr\xEAn h\xE0nh tr\xECnh 6 giai \u0111o\u1EA1n \u0111\u01B0\u1EE3c t\u1ED5ng h\u1EE3p h\xE0ng tu\u1EA7n v\xE0 tr\xECnh b\xE0y t\u1EA1i phi\xEAn h\u1ECDp CX Council."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Ki\u1EBFn tr\xFAc s\u01B0 & Tr\u01B0\u1EDFng nh\xF3m Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng d\u1EABn d\u1EAFt chuy\u1EC3n \u0111\u1ED5i t\u01B0 duy l\u1EA5y kh\xE1ch h\xE0ng l\xE0m tr\u1ECDng t\xE2m to\xE0n doanh nghi\u1EC7p, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc h\xE0nh tr\xECnh", desc: "V\u1EBD v\xE0 l\xE0m ch\u1EE7 B\u1EA3n \u0111\u1ED3 H\xE0nh tr\xECnh 6 giai \u0111o\u1EA1n li\xEAn k\u1EBFt to\xE0n b\u1ED9 \u0111i\u1EC3m ch\u1EA1m s\u1ED1 v\xE0 con ng\u01B0\u1EDDi." },
        { role: "\u0110\u1EA1i di\u1EC7n ti\u1EBFng n\xF3i kh\xE1ch", desc: "Mang b\u1EB1ng ch\u1EE9ng th\u1EF1c \u0111\u1ECBa v\xE0o c\xE1c cu\u1ED9c h\u1ECDp \u0111i\u1EC1u h\xE0nh \u0111\u1EC3 th\xFAc \u0111\u1EA9y \u01B0u ti\xEAn gi\u1EA3i quy\u1EBFt \u0111i\u1EC3m \u0111au." },
        { role: "T\xEDch h\u1EE3p c\xF4ng ngh\u1EC7 CX", desc: "Tri\u1EC3n khai truy\u1EC1n ng\u1EEF c\u1EA3nh kh\xF4ng l\u1EB7p (Zero-repeat) v\xE0 AI Sentiment Analytics realtime." },
        { role: "\u0110i\u1EC1u h\xE0nh Service Recovery", desc: "Thi\u1EBFt l\u1EADp \u0111\u1ED9i ng\u0169 ph\u1EA3n \u1EE9ng nhanh c\u1EE9u v\xE3n 85% kh\xE1ch h\xE0ng b\u1EA5t m\xE3n trong 15 ph\xFAt." },
        { role: "C\xE1 nh\xE2n h\xF3a tr\u1EA3i nghi\u1EC7m", desc: "Thi\u1EBFt k\u1EBF \u0111\u1EB7c quy\u1EC1n ph\u1EE5c v\u1EE5 cho kh\xE1ch VIP v\xE0 lu\u1ED3ng h\u1ED7 tr\u1EE3 ch\u1EE7 \u0111\u1ED9ng cho ng\u01B0\u1EDDi d\xF9ng m\u1EDBi." },
        { role: "D\u1EABn d\u1EAFt CX Council", desc: "K\u1EBFt n\u1ED1i Product, IT, Marketing v\xE0 V\u1EADn h\xE0nh c\xF9ng cam k\u1EBFt c\xE1c ch\u1EC9 s\u1ED1 tr\u1EA3i nghi\u1EC7m chung." },
        { role: "Lan t\u1ECFa v\u0103n h\xF3a CX", desc: 'T\u1ED5 ch\u1EE9c "Walk in Customer Shoes" gi\xFAp c\u1EA3 t\u1ED5 ch\u1EE9c th\u1EA5u c\u1EA3m s\xE2u s\u1EAFc t\u1EEBng tr\u1EA3i nghi\u1EC7m nh\u1ECF.' }
      ]
    },
    expectedOutcomes: {
      intro: "B\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh kh\xE1ch h\xE0ng \u0111\u1ED3ng b\u1ED9 t\u1EA1o ra tr\u1EA3i nghi\u1EC7m nh\u1EA5t qu\xE1n, m\u01B0\u1EE3t m\xE0 v\xE0 s\u1EE9c c\u1EA1nh tranh kh\xE1c bi\u1EC7t b\u1EC1n v\u1EEFng:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Ph\xE1 v\u1EE1 t\u01B0 duy c\u1EE5c b\u1ED9 ph\xF2ng ban (Silos); m\u1ECDi b\u1ED9 ph\u1EADn c\xF9ng nh\xECn v\u1EC1 m\u1ED9t b\u1EA3n \u0111\u1ED3 CJM chung." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "X\xF3a b\u1ECF 100% s\u1EF1 \u0111\u1EE9t g\xE3y th\xF4ng tin khi chuy\u1EC3n k\xEAnh v\xE0 c\u1EE9u v\xE3n 85% ca b\u1EA5t m\xE3n trong 15 ph\xFAt." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent hi\u1EC3u r\xF5 v\u1ECB tr\xED c\u1EE7a m\xECnh trong t\u1ED5ng th\u1EC3 h\xE0nh tr\xECnh kh\xE1ch h\xE0ng n\xEAn ph\u1EE5c v\u1EE5 ch\u1EE7 \u0111\u1ED9ng, th\u1EA5u c\u1EA3m h\u01A1n." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "AI Sentiment Analytics v\xE0 h\u1EC7 th\u1ED1ng truy\u1EC1n ng\u1EEF c\u1EA3nh App-CRM t\u1EA1o l\u1EDBp b\u1EA3o v\u1EC7 tr\u1EA3i nghi\u1EC7m 24/7." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "C\u1EA3m nh\u1EADn s\u1EF1 li\u1EC1n m\u1EA1ch, \u0111\u01B0\u1EE3c nh\u1EDB, \u0111\u01B0\u1EE3c t\xF4n tr\u1ECDng v\xE0 lu\xF4n \u0111\u01B0\u1EE3c l\u1EAFng nghe \u1EDF m\u1ECDi \u0111i\u1EC3m ch\u1EA1m." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "CSAT >96.5% th\xFAc \u0111\u1EA9y m\u1EA1nh t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n, gia t\u0103ng t\u1EA7n su\u1EA5t s\u1EED d\u1EE5ng v\xE0 gi\u1EDBi thi\u1EC7u t\u1EF1 nhi\xEAn." }
      ],
      outro: "Khung qu\u1EA3n tr\u1ECB H\xE0nh tr\xECnh Kh\xE1ch h\xE0ng tr\u1EDF th\xE0nh x\u01B0\u01A1ng s\u1ED1ng thi\u1EBFt k\u1EBF cho m\u1ECDi s\u1EA3n ph\u1EA9m v\xE0 d\u1ECBch v\u1EE5 m\u1EDF r\u1ED9ng sau n\xE0y."
    },
    philosophy: {
      paragraphs: [
        "Kh\xE1ch h\xE0ng kh\xF4ng \u0111\xE1nh gi\xE1 doanh nghi\u1EC7p b\u1EB1ng s\u01A1 \u0111\u1ED3 t\u1ED5 ch\u1EE9c b\xEAn trong c\u1EE7a b\u1EA1n \u2014 h\u1ECD \u0111\xE1nh gi\xE1 qua t\u1ED5ng h\xF2a c\u1EA3m x\xFAc tr\xEAn t\u1EEBng b\u01B0\u1EDBc ch\xE2n h\u1ECD \u0111i qua s\u1EA3n ph\u1EA9m v\xE0 d\u1ECBch v\u1EE5 c\u1EE7a b\u1EA1n.",
        "M\u1ED7i l\u1EA7n kh\xE1ch h\xE0ng ph\u1EA3i \u0111\u1ECDc l\u1EA1i m\xE3 giao d\u1ECBch hay gi\u1EA3i th\xEDch l\u1EA1i n\u1ED7i b\u1EE9c x\xFAc cho ng\u01B0\u1EDDi th\u1EE9 ba l\xE0 m\u1ED9t l\u1EA7n th\u01B0\u01A1ng hi\u1EC7u t\u1EF1 \u0111\xE1nh m\u1EA5t \u0111i\u1EC3m tin c\u1EADy. S\u1EF1 m\u01B0\u1EE3t m\xE0 th\u1EA7m l\u1EB7ng ch\xEDnh l\xE0 \u0111\u1EB3ng c\u1EA5p cao nh\u1EA5t c\u1EE7a thi\u1EBFt k\u1EBF tr\u1EA3i nghi\u1EC7m.",
        "Khi bi\u1EBFt l\u1EAFng nghe m\u1EA1ch c\u1EA3m x\xFAc theo th\u1EDDi gian th\u1EF1c v\xE0 k\u1ECBp th\u1EDDi ch\xECa tay ra \u0111\xFAng l\xFAc kh\xE1ch h\xE0ng th\u1EA5t v\u1ECDng nh\u1EA5t, doanh nghi\u1EC7p s\u1EBD bi\u1EBFn nh\u1EEFng v\u1EBFt n\u1EE9t d\u1ECBch v\u1EE5 th\xE0nh c\u01A1 h\u1ED9i t\u1EA1o d\u1EF1ng l\xF2ng trung th\xE0nh s\xE2u s\u1EAFc."
      ],
      coreMessage: "Th\u1EA5u c\u1EA3m t\u1EEBng \u0111i\u1EC3m ch\u1EA1m, n\xE2ng t\u1EA7m tr\u1EA3i nghi\u1EC7m 5 sao."
    }
  },
  p3_3: {
    subtitleEn: "Closed-Loop VoC Analytics & Product Improvement Advocacy",
    tagline: "G\u1EAFn nh\xE3n VoC chu\u1EA9n x\xE1c \u2013 \u0110\u1ECBnh l\u01B0\u1EE3ng n\u1ED7i \u0111au ng\u01B0\u1EDDi d\xF9ng \u2013 Ph\xE1t hi\u1EC7n l\u1ED7i <15 ph\xFAt \u2013 Th\xFAc \u0111\u1EA9y c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m.",
    overview: [
      'Ph\xE2n t\xEDch ph\u1EA3n h\u1ED3i v\xE0 th\xFAc \u0111\u1EA9y c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m l\xE0 d\u1EF1 \xE1n bi\u1EBFn ph\xF2ng CSKH t\u1EEB b\u1ED9 ph\u1EADn "ch\u1EEFa ch\xE1y cu\u1ED1i d\xF2ng" th\xE0nh trung t\xE2m t\xECnh b\xE1o d\u1EEF li\u1EC7u s\u1EA3n ph\u1EA9m (Product Intelligence Hub), thi\u1EBFt l\u1EADp c\u1EA7u n\u1ED1i \u0111\u1ECBnh l\u01B0\u1EE3ng ch\u1EB7t ch\u1EBD gi\u1EEFa CSKH, Product Management v\xE0 Engineering.',
      "Th\xF4ng qua chu\u1EA9n h\xF3a h\u1EC7 th\u1ED1ng ph\xE2n lo\u1EA1i l\u1ED7i VoC (Voice of Customer Taxonomy) tr\xEAn CRM, t\xEDch h\u1EE3p Dashboard \u0111\u1ECBnh l\u01B0\u1EE3ng m\u1EE9c \u0111\u1ED9 \u1EA3nh h\u01B0\u1EDFng v\xE0 v\u1EADn h\xE0nh c\u01A1 ch\u1EBF giao ban \u0111\u1ECBnh k\u1EF3 CSKH \u2013 Product h\xE0ng tu\u1EA7n, m\u1ECDi n\u1ED7i \u0111au l\u1EB7p \u0111i l\u1EB7p l\u1EA1i c\u1EE7a ng\u01B0\u1EDDi d\xF9ng \u0111\u1EC1u \u0111\u01B0\u1EE3c ch\u1EE9ng minh b\u1EB1ng s\u1ED1 li\u1EC7u ti\u1EC1n b\u1EA1c v\xE0 t\u1EA7n su\u1EA5t thuy\u1EBFt ph\u1EE5c.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Chi\u1EBFn l\u01B0\u1EE3c Ti\u1EBFng n\xF3i Kh\xE1ch h\xE0ng, tr\u1ECDng t\xE2m l\xE0 x\xF3a b\u1ECF c\u1EA3nh b\xE1o c\u1EA3m t\xEDnh, r\xFAt ng\u1EAFn th\u1EDDi gian ph\xE1t hi\u1EC7n l\u1ED7i h\u1EC7 th\u1ED1ng di\u1EC7n r\u1ED9ng xu\u1ED1ng d\u01B0\u1EDBi 15 ph\xFAt v\xE0 th\xFAc \u0111\u1EA9y kh\u1EAFc ph\u1EE5c h\u01A1n 200 \u0111i\u1EC3m ngh\u1EBDn UX/UI, gi\xFAp gi\u1EA3m 40% t\u1ED5ng l\u01B0\u1EE3ng ticket l\u1ED7i s\u1EA3n ph\u1EA9m."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi thi\u1EBFt l\u1EADp c\u1EA7u n\u1ED1i d\u1EEF li\u1EC7u VoC kh\xE9p k\xEDn, kho ph\u1EA3n h\u1ED3i qu\xFD gi\xE1 t\u1EA1i ph\xF2ng CSKH b\u1ECB l\xE3ng ph\xED nghi\xEAm tr\u1ECDng do 7 nguy\xEAn nh\xE2n sau:",
      challenges: [
        "CSKH ti\u1EBFp nh\u1EADn h\xE0ng ch\u1EE5c ngh\xECn ph\u1EA3n \xE1nh v\u1EC1 l\u1ED7i app v\xE0 b\u1EA5t ti\u1EC7n UX/UI m\u1ED7i th\xE1ng nh\u01B0ng d\u1EEF li\u1EC7u n\u1EB1m ch\u1EBFt trong ticket, kh\xF4ng \u0111\u01B0\u1EE3c g\u1EEDi t\u1EDBi \u0111\u1ED9i S\u1EA3n ph\u1EA9m.",
        'Khi CSKH b\xE1o l\u1ED7i sang Product b\u1EB1ng m\xF4 t\u1EA3 \u0111\u1ECBnh t\xEDnh ("kh\xE1ch hay ch\xEA kh\xF3 d\xF9ng"), \u0111\u1ED9i S\u1EA3n ph\u1EA9m kh\xF3 \u0111\u1ECBnh l\u01B0\u1EE3ng m\u1EE9c \u0111\u1ED9 nghi\xEAm tr\u1ECDng \u0111\u1EC3 \u01B0u ti\xEAn \u0111\u01B0a v\xE0o Sprint.',
        "Nh\xE2n vi\xEAn CSKH g\u1EAFn th\u1EBB ph\xE2n lo\u1EA1i ticket qua loa theo th\xF3i quen, d\u1EABn \u0111\u1EBFn s\u1ED1 li\u1EC7u nguy\xEAn nh\xE2n l\u1ED7i b\u1ECB nhi\u1EC5u v\xE0 thi\u1EBFu \u0111\u1ED9 tin c\u1EADy.",
        "C\xE1c l\u1ED7i h\u1EC7 th\u1ED1ng di\u1EC7n r\u1ED9ng (Silent Outages) ph\xE1t sinh \u1EDF b\u1EA3n c\u1EADp nh\u1EADt App m\u1EDBi th\u01B0\u1EDDng m\u1EA5t h\xE0ng gi\u1EDD m\u1EDBi \u0111\u01B0\u1EE3c ph\xE1t hi\u1EC7n sau khi t\u1ED5ng \u0111\xE0i b\u1ECB d\u1ED9i bom.",
        "Thi\u1EBFu c\u01A1 ch\u1EBF theo d\xF5i v\xF2ng \u0111\u1EDDi l\u1ED7i (Feedback Loop): CSKH b\xE1o l\u1ED7i l\xEAn IT nh\u01B0ng kh\xF4ng bi\u1EBFt khi n\xE0o \u0111\u01B0\u1EE3c s\u1EEDa \u0111\u1EC3 th\xF4ng b\xE1o l\u1EA1i cho kh\xE1ch h\xE0ng.",
        "\u0110\u1ED9i ng\u0169 Agent ph\u1EA3i tr\u1EA3 l\u1EDDi th\u1EE7 c\xF4ng h\xE0ng ngh\xECn ticket l\u1EB7p l\u1EA1i do c\xF9ng m\u1ED9t n\xFAt b\u1EA5m kh\xF3 hi\u1EC3u ho\u1EB7c th\xF4ng b\xE1o l\u1ED7i sai ch\xEDnh t\u1EA3 tr\xEAn \u1EE9ng d\u1EE5ng.",
        "Ch\u01B0a t\xEDnh to\xE1n \u0111\u01B0\u1EE3c chi ph\xED ph\u1EE5c v\u1EE5 (Cost-to-Serve) do l\u1ED7i s\u1EA3n ph\u1EA9m g\xE2y ra \u0111\u1EC3 l\xE0m c\u01A1 s\u1EDF thuy\u1EBFt ph\u1EE5c Ban Gi\xE1m \u0111\u1ED1c \u0111\u1EA7u t\u01B0 t\u1ED1i \u01B0u UX."
      ],
      challengeTitles: [
        "L\xE3ng ph\xED d\u1EEF li\u1EC7u VoC",
        "Thi\u1EBFu s\u1ED1 li\u1EC7u thuy\u1EBFt ph\u1EE5c",
        "G\u1EAFn nh\xE3n thi\u1EBFu chu\u1EA9n",
        "Ph\xE1t hi\u1EC7n l\u1ED7i ch\u1EADm",
        "\u0110\u1EE9t v\xF2ng ph\u1EA3n h\u1ED3i l\u1ED7i",
        "G\xE1nh ticket do UX l\u1ED7i",
        "Ch\u01B0a \u0111o chi ph\xED l\u1ED7i"
      ],
      conclusion: "C\u1EA7n chu\u1EA9n h\xF3a c\xE2y ph\xE2n lo\u1EA1i VoC chi ti\u1EBFt tr\xEAn CRM, x\xE2y d\u1EF1ng Dashboard \u0111\u1ECBnh l\u01B0\u1EE3ng t\xE1c \u0111\u1ED9ng ng\u01B0\u1EDDi d\xF9ng & chi ph\xED, \u0111\u1ED3ng th\u1EDDi kh\xF3a ch\u1EB7t nh\u1ECBp h\u1ECDp \u01B0u ti\xEAn c\u1EA3i ti\u1EBFn c\xF9ng Product."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu chu\u1EA9n h\xF3a d\u1EEF li\u1EC7u VoC",
        items: [
          "X\xE2y d\u1EF1ng H\u1EC7 th\u1ED1ng Nh\xE3n VoC (VoC Taxonomy) 3 t\u1EA7ng chu\u1EA9n x\xE1c \u0111\u1EBFn t\u1EEBng m\xE0n h\xECnh t\xEDnh n\u0103ng v\xE0 m\xE3 l\u1ED7i k\u1EF9 thu\u1EADt tr\xEAn CRM.",
          "\u1EE8ng d\u1EE5ng t\u1EF1 \u0111\u1ED9ng ph\xE2n lo\u1EA1i b\u1EB1ng t\u1EEB kh\xF3a/AI \u0111\u1EA1t \u0111\u1ED9 ch\xEDnh x\xE1c g\u1EAFn nh\xE3n \u2265 95% tr\xEAn to\xE0n b\u1ED9 t\u01B0\u01A1ng t\xE1c \u0111a k\xEAnh.",
          "\u0110\u1ECBnh l\u01B0\u1EE3ng r\xF5 s\u1ED1 l\u01B0\u1EE3ng ng\u01B0\u1EDDi d\xF9ng \u1EA3nh h\u01B0\u1EDFng v\xE0 chi ph\xED gi\u1EDD c\xF4ng CSKH ph\xE1t sinh cho t\u1EEBng \u0111i\u1EC3m ngh\u1EBDn s\u1EA3n ph\u1EA9m."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu c\u1EA3nh b\xE1o s\u1EDBm & ph\u1ED1i h\u1EE3p",
        items: [
          "Thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng ph\xE1t hi\u1EC7n b\u1EA5t th\u01B0\u1EDDng theo th\u1EDDi gian th\u1EF1c r\xFAt ng\u1EAFn th\u1EDDi gian nh\u1EADn di\u1EC7n l\u1ED7i di\u1EC7n r\u1ED9ng xu\u1ED1ng < 15 ph\xFAt.",
          "V\u1EADn h\xE0nh nh\u1ECBp giao ban h\xE0ng tu\u1EA7n CSKH \u2013 Product \u2013 IT s\u1EED d\u1EE5ng chung Jira Backlog \u0111\u1EC3 ch\u1ED1t \u01B0u ti\xEAn s\u1EEDa l\u1ED7i t\u1EEBng Sprint.",
          "Kh\xE9p k\xEDn v\xF2ng ph\u1EA3n h\u1ED3i: t\u1EF1 \u0111\u1ED9ng b\xE1o cho CSKH v\xE0 kh\xE1ch h\xE0ng ngay khi b\u1EA3n v\xE1 s\u1EA3n ph\u1EA9m \u0111\u01B0\u1EE3c ph\xE1t h\xE0nh."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu gi\u1EA3m l\u1ED7i & t\u1ED1i \u01B0u UX",
        items: [
          "Th\xFAc \u0111\u1EA9y kh\u1EAFc ph\u1EE5c tri\u1EC7t \u0111\u1EC3 >200 \u0111i\u1EC3m ngh\u1EBDn UX/UI v\xE0 l\u1ED7i t\xEDnh n\u0103ng m\u1ED7i n\u0103m d\u1EF1a tr\xEAn d\u1EEF li\u1EC7u th\u1EF1c \u0111\u1ECBa.",
          "Gi\u1EA3m 40% t\u1EF7 tr\u1ECDng ticket ph\xE1t sinh do l\u1ED7i h\u1EC7 th\u1ED1ng ho\u1EB7c giao di\u1EC7n g\xE2y hi\u1EC3u nh\u1EA7m cho ng\u01B0\u1EDDi d\xF9ng.",
          "Tham gia th\u1EA9m \u0111\u1ECBnh tr\u1EA3i nghi\u1EC7m (CX Sign-off) tr\u01B0\u1EDBc khi c\xE1c t\xEDnh n\u0103ng m\u1EDBi \u0111\u01B0\u1EE3c \u0111\u01B0a ra th\u1ECB tr\u01B0\u1EDDng."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt k\u1EBF c\xE2y ph\xE2n lo\u1EA1i VoC 3 t\u1EA7ng & chu\u1EA9n h\xF3a g\u1EAFn nh\xE3n CRM",
        intro: "Bi\u1EBFn m\u1ECDi cu\u1ED9c g\u1ECDi, tin nh\u1EAFn v\xE0 \u0111\xE1nh gi\xE1 c\u1EEDa h\xE0ng \u1EE9ng d\u1EE5ng th\xE0nh d\u1EEF li\u1EC7u c\u1EA5u tr\xFAc s\u1EA1ch c\xF3 th\u1EC3 ph\xE2n t\xEDch \u0111\u01B0\u1EE3c.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p v\u1EDBi c\xE1c Product Owner thi\u1EBFt l\u1EADp c\u1EA5u tr\xFAc nh\xE3n 3 t\u1EA7ng: S\u1EA3n ph\u1EA9m/T\xEDnh n\u0103ng \u2192 B\u01B0\u1EDBc thao t\xE1c \u2192 Nguy\xEAn nh\xE2n c\u1EE5 th\u1EC3 (Bug, Ch\u1EADm, Kh\xF3 hi\u1EC3u UX, Thi\u1EBFu t\xEDnh n\u0103ng).",
          "T\xEDch h\u1EE3p danh s\xE1ch nh\xE3n b\u1EAFt bu\u1ED9c ch\u1ECDn tr\u01B0\u1EDBc khi \u0111\xF3ng ticket (Required Disposition) nh\u01B0ng gi\u1EDBi h\u1EA1n g\u1ECDn g\xE0ng d\u1EC5 ch\u1ECDn d\u01B0\u1EDBi 3 gi\xE2y.",
          "Thi\u1EBFt l\u1EADp t\u1EEB \u0111i\u1EC3n g\xE1n nh\xE3n t\u1EF1 \u0111\u1ED9ng (Auto-tagging) d\u1EF1a tr\xEAn n\u1ED9i dung chat, b\xECnh lu\u1EADn App Store/CH Play v\xE0 l\u1EDDi tho\u1EA1i Speech-to-Text.",
          "Thu th\u1EADp th\xEAm d\u1EEF li\u1EC7u k\u1EF9 thu\u1EADt \u0111\xEDnh k\xE8m t\u1EF1 \u0111\u1ED9ng trong ticket nh\u01B0 phi\xEAn b\u1EA3n App, h\u1EC7 \u0111i\u1EC1u h\xE0nh iOS/Android, m\xE3 l\u1ED7i API.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra ch\xE9o (Tagging Audit) h\xE0ng tu\u1EA7n \u0111\u1EC3 gi\u1EEF \u0111\u1ED9 s\u1EA1ch d\u1EEF li\u1EC7u tr\xEAn 95%."
        ],
        deliverable: "B\u1ED9 VoC Taxonomy 3 t\u1EA7ng chu\u1EA9n h\xF3a c\xF9ng Product v\xE0 H\u1EC7 th\u1ED1ng Auto-tagging tr\xEAn CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "X\xE2y d\u1EF1ng Dashboard VoC \u0111\u1ECBnh l\u01B0\u1EE3ng & c\u1EA3nh b\xE1o l\u1ED7i <15 ph\xFAt",
        intro: "Tr\u1EF1c quan h\xF3a ti\u1EBFng n\xF3i kh\xE1ch h\xE0ng th\xE0nh bi\u1EC3u \u0111\u1ED3 t\xE1c \u0111\u1ED9ng r\xF5 r\xE0ng theo th\u1EDDi gian th\u1EF1c.",
        tasks: [
          "Thi\u1EBFt k\u1EBF Dashboard VoC Realtime hi\u1EC3n th\u1ECB Top 10 nh\xF3m l\u1ED7i t\u0103ng v\u1ECDt trong 15 ph\xFAt g\u1EA7n nh\u1EA5t, ph\xE2n t\xE1ch theo phi\xEAn b\u1EA3n App v\u1EEBa ph\xE1t h\xE0nh.",
          "C\u1EA5u h\xECnh thu\u1EADt to\xE1n ph\xE1t hi\u1EC7n gai \u0111\u1ED9t bi\u1EBFn (Spike Detection Alert): t\u1EF1 \u0111\u1ED9ng b\u1EAFn c\u1EA3nh b\xE1o v\xE0o nh\xF3m Slack/Teams K\u1EF9 thu\u1EADt \u2013 CSKH khi m\u1ED9t m\xE3 l\u1ED7i t\u0103ng >200% so v\u1EDBi trung b\xECnh gi\u1EDD.",
          'X\xE2y d\u1EF1ng b\u1EA3ng quy \u0111\u1ED5i "Chi ph\xED Ticket" (Ticket Cost Calculator): nh\xE2n s\u1ED1 l\u01B0\u1EE3ng ticket c\u1EE7a m\u1ED9t l\u1ED7i UX v\u1EDBi th\u1EDDi gian x\u1EED l\xFD trung b\xECnh \u0111\u1EC3 ra s\u1ED1 gi\u1EDD c\xF4ng \u0111ang b\u1ECB \u0111\u1ED1t m\u1ED7i th\xE1ng.',
          "T\u1ED5ng h\u1EE3p bi\u1EC3u \u0111\u1ED3 c\u1EA3m x\xFAc v\xE0 t\u1EEB kh\xF3a ph\xE0n n\xE0n n\u1ED5i b\u1EADt t\u1EEB b\xECnh lu\u1EADn m\u1EA1ng x\xE3 h\u1ED9i v\xE0 Store Reviews.",
          "C\u1EA5p quy\u1EC1n xem tr\u1EF1c ti\u1EBFp Dashboard VoC cho to\xE0n b\u1ED9 Product Manager v\xE0 Tech Lead."
        ],
        note: 'Khi n\xF3i chuy\u1EC7n v\u1EDBi Product b\u1EB1ng con s\u1ED1 "l\u1ED7i n\xFAt X \u0111ang ti\xEAu t\u1ED1n 450 gi\u1EDD tr\u1EF1c t\u1ED5ng \u0111\xE0i m\u1ED7i th\xE1ng", \u0111\u1EC1 xu\u1EA5t c\u1EA3i ti\u1EBFn \u0111\u01B0\u1EE3c \u01B0u ti\xEAn ngay l\u1EADp t\u1EE9c.',
        deliverable: "Dashboard VoC Realtime & H\u1EC7 th\u1ED1ng C\u1EA3nh b\xE1o L\u1ED7i Di\u1EC7n r\u1ED9ng < 15 ph\xFAt."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Thi\u1EBFt l\u1EADp c\u1EA7u n\u1ED1i Jira & nh\u1ECBp giao ban CSKH \u2013 Product tu\u1EA7n",
        intro: "T\u1EA1o c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p ch\xEDnh th\u1EE9c \u0111\u01B0a ti\u1EBFng n\xF3i th\u1EF1c \u0111\u1ECBa v\xE0o quy tr\xECnh ph\xE1t tri\u1EC3n ph\u1EA7n m\u1EC1m h\xE0ng tu\u1EA7n.",
        tasks: [
          "K\u1EBFt n\u1ED1i t\xEDch h\u1EE3p 2 chi\u1EC1u gi\u1EEFa CRM CSKH v\xE0 Jira c\u1EE7a \u0111\u1ED9i K\u1EF9 thu\u1EADt \u0111\u1EC3 chuy\u1EC3n ticket l\u1ED7i k\xE8m b\u1EB1ng ch\u1EE9ng video/log ch\u1EC9 b\u1EB1ng 1 click.",
          "T\u1ED5 ch\u1EE9c bu\u1ED5i giao ban VoC Product Review c\u1ED1 \u0111\u1ECBnh 45 ph\xFAt m\u1ED7i tu\u1EA7n gi\u1EEFa CS Lead, Product Owner v\xE0 QA Engineer.",
          "Chu\u1EA9n h\xF3a b\u1EA3ng x\u1EBFp h\u1EA1ng VoC Priority Score d\u1EF1a tr\xEAn: S\u1ED1 kh\xE1ch b\u1ECB \u1EA3nh h\u01B0\u1EDFng \xD7 M\u1EE9c \u0111\u1ED9 \u1EE9c ch\u1EBF \xD7 Chi ph\xED h\u1ED7 tr\u1EE3.",
          'Th\u1ED1ng nh\u1EA5t cam k\u1EBFt SLA s\u1EEDa l\u1ED7i: l\u1ED7i P1 (ch\u1EB7n giao d\u1ECBch) x\u1EED l\xFD n\xF3ng trong gi\u1EDD, nh\xF3m "Top 5 UX Friction" b\u1EAFt bu\u1ED9c \u0111\u01B0a v\xE0o Sprint k\u1EBF ti\u1EBFp.',
          "C\u1EADp nh\u1EADt minh b\u1EA1ch tr\u1EA1ng th\xE1i Jira (In Sprint / Testing / Released) ng\u01B0\u1EE3c v\u1EC1 b\u1EA3ng theo d\xF5i c\u1EE7a CSKH."
        ],
        deliverable: "C\u1EA7u n\u1ED1i t\xEDch h\u1EE3p CRM\u2013Jira v\xE0 Nghi th\u1EE9c Giao ban Tu\u1EA7n CSKH \u2013 Product."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: 'Chi\u1EBFn d\u1ECBch "S\u0103n di\u1EC7t" 200+ \u0111i\u1EC3m ngh\u1EBDn UX/UI & l\u1ED7i v\u1EB7t (Paper Cuts)',
        intro: "Gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m nh\u1EEFng b\u1EA5t ti\u1EC7n nh\u1ECF nh\u1EB7t nh\u01B0ng l\u1EB7p \u0111i l\u1EB7p l\u1EA1i h\xE0ng tr\u0103m ngh\xECn l\u1EA7n.",
        tasks: [
          'T\u1ED5ng h\u1EE3p danh s\xE1ch "Top 50 Paper Cuts" m\u1ED7i qu\xFD \u2014 nh\u1EEFng l\u1ED7i ch\u1EEF kh\xF3 hi\u1EC3u, n\xFAt b\u1EA5m khu\u1EA5t t\u1EA7m nh\xECn ho\u1EB7c lu\u1ED3ng x\xE1c th\u1EF1c r\u01B0\u1EDDm r\xE0 khi\u1EBFn kh\xE1ch g\u1ECDi h\u1ECFi nhi\u1EC1u.',
          "\u0110\xF3ng g\xF3i th\xE0nh g\xF3i Quick UX Fixes nh\u1ECF g\u1ECDn \u0111\u1EC3 \u0111\u1ED9i Frontend/Mobile x\u1EED l\xFD nhanh trong c\xE1c ng\xE0y k\u1EF9 thu\u1EADt h\xE0ng th\xE1ng.",
          "\u0110\u1EC1 xu\u1EA5t vi\u1EBFt l\u1EA1i to\xE0n b\u1ED9 th\xF4ng b\xE1o l\u1ED7i (Error Microcopy) tr\xEAn \u1EE9ng d\u1EE5ng theo h\u01B0\u1EDBng n\xF3i r\xF5 l\xFD do v\xE0 c\xE1ch t\u1EF1 kh\u1EAFc ph\u1EE5c b\u1EB1ng ti\u1EBFng Vi\u1EC7t th\xE2n thi\u1EC7n.",
          "B\u1ED5 sung t\xEDnh n\u0103ng t\u1EF1 s\u1EEDa tr\u1EF1c ti\u1EBFp tr\xEAn App (Self-healing features) cho c\xE1c y\xEAu c\u1EA7u hay ph\u1EA3i nh\u1EDD t\u1ED5ng \u0111\xE0i nh\u01B0 c\u1EADp nh\u1EADt th\xF4ng tin nh\u1ECF hay g\u1EEDi l\u1EA1i m\xE3 OTP.",
          "Theo d\xF5i m\u1EE9c s\u1EE5t gi\u1EA3m ticket c\u1EE7a t\u1EEBng t\xEDnh n\u0103ng ngay sau khi b\u1EA3n s\u1EEDa l\u1ED7i l\xEAn s\xF3ng."
        ],
        deliverable: "Danh m\u1EE5c 200+ \u0110i\u1EC3m ngh\u1EBDn UX/UI \u0111\u01B0\u1EE3c Kh\u1EAFc ph\u1EE5c v\xE0 B\u1ED9 Microcopy L\u1ED7i Th\xE2n thi\u1EC7n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Tham gia ki\u1EC3m th\u1EED s\u1EDBm & th\u1EA9m \u0111\u1ECBnh UX tr\u01B0\u1EDBc khi ra m\u1EAFt t\xEDnh n\u0103ng (Shift-Left)",
        intro: "Ng\u0103n ch\u1EB7n ticket l\u1ED7i t\u1EEB trong tr\u1EE9ng n\u01B0\u1EDBc tr\u01B0\u1EDBc khi t\xEDnh n\u0103ng m\u1EDBi \u0111\u01B0\u1EE3c ph\xE1t h\xE0nh t\u1EDBi h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng.",
        tasks: [
          "C\u1EED \u0111\u1EA1i di\u1EC7n CS Lead/QA tham gia xem b\u1EA3n thi\u1EBFt k\u1EBF Figma v\xE0 phi\xEAn b\u1EA3n th\u1EED nghi\u1EC7m Alpha/Beta c\u1EE7a c\xE1c t\xEDnh n\u0103ng tr\u1ECDng \u0111i\u1EC3m.",
          "\u0110\xF3ng g\xF3p g\xF3c nh\xECn th\u1EF1c t\u1EBF t\u1EEB h\xE0ng tri\u1EC7u cu\u1ED9c g\u1ECDi \u0111\u1EC3 c\u1EA3nh b\xE1o s\u1EDBm nh\u1EEFng b\u01B0\u1EDBc d\u1EC5 khi\u1EBFn kh\xE1ch h\xE0ng ph\u1ED5 th\xF4ng thao t\xE1c nh\u1EA7m.",
          'Th\u1EF1c hi\u1EC7n ki\u1EC3m tra ti\xEAu chu\u1EA9n "Supportability Checklist" (\u0111\xE3 c\xF3 m\xE3 l\u1ED7i r\xF5 r\xE0ng, c\xF4ng c\u1EE5 tra c\u1EE9u cho Agent tr\xEAn CRM, b\xE0i Help Center ch\u01B0a) tr\u01B0\u1EDBc khi Product b\u1EA5m n\xFAt ph\xE1t h\xE0nh.',
          "Theo d\xF5i s\xE1t ch\u1EC9 s\u1ED1 l\u1ED7i trong 48 gi\u1EDD \u0111\u1EA7u sau m\u1ED7i \u0111\u1EE3t ph\xE1t h\xE0nh b\u1EA3n c\u1EADp nh\u1EADt App m\u1EDBi (Release Hypercare).",
          "\u0110\u1EC1 xu\u1EA5t t\u1EA1m d\u1EEBng m\u1EDF r\u1ED9ng rollout (Rollback/Hold Rollout) ngay n\u1EBFu t\u1EF7 l\u1EC7 ticket l\u1ED7i v\u01B0\u1EE3t ng\u01B0\u1EE1ng an to\xE0n."
        ],
        deliverable: "Quy tr\xECnh CX Shift-Left Sign-off v\xE0 Supportability Checklist tr\u01B0\u1EDBc Release."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Kh\xE9p k\xEDn v\xF2ng ph\u1EA3n h\u1ED3i t\u1EDBi kh\xE1ch h\xE0ng (Close the Loop with Users)",
        intro: "Khi\u1EBFn kh\xE1ch h\xE0ng c\u1EA3m nh\u1EADn \xFD ki\u1EBFn \u0111\xF3ng g\xF3p c\u1EE7a h\u1ECD th\u1EF1c s\u1EF1 t\u1EA1o ra s\u1EF1 thay \u0111\u1ED5i t\xEDch c\u1EF1c.",
        tasks: [
          "T\u1EF1 \u0111\u1ED9ng \u0111\xE1nh d\u1EA5u c\xE1c kh\xE1ch h\xE0ng t\u1EEBng g\xF3p \xFD ho\u1EB7c g\u1EB7p l\u1ED7i khi b\u1EA3n v\xE1 s\u1EA3n ph\u1EA9m v\u1EEBa \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt th\xE0nh c\xF4ng.",
          'G\u1EEDi th\xF4ng b\xE1o In-app/Email/Tin nh\u1EAFn c\u1EA3m \u01A1n k\xE8m th\xF4ng b\xE1o: "V\u1EA5n \u0111\u1EC1 anh/ch\u1ECB t\u1EEBng ph\u1EA3n \xE1nh \u0111\xE3 \u0111\u01B0\u1EE3c ch\xFAng t\xF4i c\u1EA3i ti\u1EBFn".',
          'T\u1ED5ng h\u1EE3p c\xE2u chuy\u1EC7n "T\u1EEB ph\u1EA3n h\u1ED3i kh\xE1ch h\xE0ng \u0111\u1EBFn n\xE2ng c\u1EA5p s\u1EA3n ph\u1EA9m" \u0111\u0103ng t\u1EA3i \u0111\u1ECBnh k\u1EF3 \u0111\u1EC3 khuy\u1EBFn kh\xEDch c\u1ED9ng \u0111\u1ED3ng ti\u1EBFp t\u1EE5c g\xF3p \xFD x\xE2y d\u1EF1ng.',
          "M\u1EDDi m\u1ED9t s\u1ED1 kh\xE1ch h\xE0ng nhi\u1EC7t t\xECnh g\xF3p \xFD tham gia nh\xF3m tr\u1EA3i nghi\u1EC7m s\u1EDBm t\xEDnh n\u0103ng m\u1EDBi (Beta Testers).",
          "C\u1EADp nh\u1EADt t\u1EE9c th\xEC b\xE0i vi\u1EBFt Help Center v\xE0 th\xF4ng b\xE1o n\u1ED9i b\u1ED9 cho Agent khi l\u1ED7i \u0111\xE3 \u0111\u01B0\u1EE3c s\u1EEDa xong."
        ],
        deliverable: "Quy tr\xECnh Th\xF4ng b\xE1o \u0110\xF3ng v\xF2ng Kh\xE1ch h\xE0ng khi S\u1EA3n ph\u1EA9m C\u1EA3i ti\u1EBFn."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 gi\u1EA3m t\u1EA3i ticket & t\u1ED1i \u01B0u chi ph\xED v\u1EADn h\xE0nh",
        intro: "Ch\u1EE9ng minh m\u1ED1i li\xEAn h\u1EC7 tr\u1EF1c ti\u1EBFp gi\u1EEFa l\u1EAFng nghe VoC, s\u1EEDa l\u1ED7i s\u1EA3n ph\u1EA9m v\xE0 ti\u1EBFt ki\u1EC7m ng\xE2n s\xE1ch CSKH.",
        tasks: [
          '\u0110o t\u1EF7 l\u1EC7 Contact Rate (s\u1ED1 ticket ph\xE1t sinh tr\xEAn m\u1ED7i 1,000 giao d\u1ECBch) theo t\u1EEBng th\xE1ng \u0111\u1EC3 ch\u1EE9ng minh s\u1EA3n ph\u1EA9m ng\xE0y c\xE0ng "\xEDt l\u1ED7i" h\u01A1n.',
          "Th\u1ED1ng k\xEA s\u1ED1 l\u01B0\u1EE3ng ticket gi\u1EA3m \u0111\u01B0\u1EE3c (Tickets Eliminated) sau m\u1ED7i \u0111\u1EE3t kh\u1EAFc ph\u1EE5c \u0111i\u1EC3m ngh\u1EBDn UX/UI l\u1EDBn.",
          "T\xEDnh to\xE1n gi\xE1 tr\u1ECB t\xE0i ch\xEDnh ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c t\u1EEB vi\u1EC7c kh\xF4ng ph\u1EA3i tuy\u1EC3n th\xEAm Agent \u0111\u1EC3 g\xE1nh l\u01B0\u1EE3ng ticket l\u1ED7i t\u0103ng theo \u0111\xE0 t\u0103ng tr\u01B0\u1EDFng ng\u01B0\u1EDDi d\xF9ng.",
          "\u0110\xE1nh gi\xE1 hi\u1EC7u qu\u1EA3 ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban CSKH \u2013 Product th\xF4ng qua kh\u1EA3o s\xE1t ch\xE9o m\u1ED7i qu\xFD.",
          "\u0110\u01B0a c\xE1c ca \u0111i\u1EC3n h\xECnh v\u1EC1 VoC th\xFAc \u0111\u1EA9y c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m v\xE0o b\xE1o c\xE1o chi\u1EBFn l\u01B0\u1EE3c tr\xECnh Ban Gi\xE1m \u0111\u1ED1c."
        ],
        deliverable: "B\xE1o c\xE1o \u0110o l\u01B0\u1EDDng Gi\u1EA3m Contact Rate & ROI C\u1EA3i ti\u1EBFn S\u1EA3n ph\u1EA9m t\u1EEB D\u1EEF li\u1EC7u VoC."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n v\u1EADn h\xE0nh theo chu tr\xECnh Closed-Loop VoC Engineering: Thu th\u1EADp s\u1EA1ch \u2013 \u0110\u1ECBnh l\u01B0\u1EE3ng t\xE1c \u0111\u1ED9ng \u2013 Giao ban \u01B0u ti\xEAn \u2013 S\u1EEDa t\u1EADn g\u1ED1c \u2013 \u0110o l\u01B0\u1EDDng gi\u1EA3m t\u1EA3i.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Chu\u1EA9n h\xF3a VoC Tagging", desc: "Thi\u1EBFt k\u1EBF c\xE2y nh\xE3n 3 t\u1EA7ng c\xF9ng Product v\xE0 t\xEDch h\u1EE3p Auto-tagging s\u1EA1ch \u226595%." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Dashboard & C\u1EA3nh b\xE1o", desc: "X\xE2y d\u1EF1ng gi\xE1m s\xE1t th\u1EDDi gian th\u1EF1c b\u1EAFt l\u1ED7i di\u1EC7n r\u1ED9ng trong <15 ph\xFAt." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "C\u1EA7u n\u1ED1i CRM \u2013 Jira", desc: "K\u1EBFt n\u1ED1i ticket sang Jira Product k\xE8m b\u1EB1ng ch\u1EE9ng v\xE0 h\u1ECDp \u01B0u ti\xEAn h\xE0ng tu\u1EA7n." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Di\u1EC7t 200+ \u0110i\u1EC3m ngh\u1EBDn", desc: "Gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m l\u1ED7i UX/UI, c\u1EA3i bi\xEAn microcopy v\xE0 th\u1EA9m \u0111\u1ECBnh Shift-Left." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Close Loop & \u0110o ROI", desc: "B\xE1o tin cho kh\xE1ch khi l\u1ED7i \u0111\xE3 s\u1EEDa v\xE0 \u0111o m\u1EE9c gi\u1EA3m Contact Rate h\xE0ng th\xE1ng." }
      ],
      outro: "M\u1ECDi bu\u1ED5i h\u1ECDp CSKH \u2013 Product \u0111\u1EC1u b\u1EAFt \u0111\u1EA7u t\u1EEB d\u1EEF li\u1EC7u th\u1EF1c ch\u1EE9ng tr\xEAn Dashboard thay v\xEC tranh lu\u1EADn c\u1EA3m t\xEDnh."
    },
    metrics: {
      intro: "Th\xE0nh c\xF4ng c\u1EE7a ch\u01B0\u01A1ng tr\xECnh VoC th\xFAc \u0111\u1EA9y s\u1EA3n ph\u1EA9m \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng tr\u1EF1c ti\u1EBFp qua s\u1EF1 s\u1EE5t gi\u1EA3m l\u1ED7i v\xE0 t\u1ED1c \u0111\u1ED9 ph\u1EA3n \u1EE9ng k\u1EF9 thu\u1EADt.",
      table: [
        { category: "S\u1ED1 \u0110i\u1EC3m ngh\u1EBDn \u0110\u01B0\u1EE3c S\u1EEDa", indicators: "Kh\u1EAFc ph\u1EE5c > 200 \u0111i\u1EC3m ngh\u1EBDn UX/UI v\xE0 l\u1ED7i t\xEDnh n\u0103ng trong n\u0103m" },
        { category: "Gi\u1EA3m Ticket L\u1ED7i H\u1EC7 th\u1ED1ng", indicators: "Gi\u1EA3m 40% t\u1ED5ng l\u01B0\u1EE3ng ticket li\xEAn quan \u0111\u1EBFn l\u1ED7i s\u1EA3n ph\u1EA9m v\xE0 kh\xF3 hi\u1EC3u UX" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\xE1t hi\u1EC7n S\u1EF1 c\u1ED1", indicators: "R\xFAt ng\u1EAFn th\u1EDDi gian ph\xE1t hi\u1EC7n l\u1ED7i di\u1EC7n r\u1ED9ng xu\u1ED1ng < 15 ph\xFAt" },
        { category: "\u0110\u1ED9 s\u1EA1ch D\u1EEF li\u1EC7u VoC", indicators: "\u2265 95% t\u01B0\u01A1ng t\xE1c \u0111\u01B0\u1EE3c g\u1EAFn \u0111\xFAng nh\xE3n ph\xE2n lo\u1EA1i 3 t\u1EA7ng tr\xEAn CRM" },
        { category: "T\u1EF7 l\u1EC7 \u0110\u01B0a v\xE0o Sprint", indicators: "\u2265 85% Top 5 v\u1EA5n \u0111\u1EC1 VoC nghi\xEAm tr\u1ECDng h\xE0ng th\xE1ng \u0111\u01B0\u1EE3c Product cam k\u1EBFt x\u1EED l\xFD" },
        { category: "Gi\u1EA3m T\u1EF7 l\u1EC7 Li\xEAn h\u1EC7 L\u1ED7i", indicators: "Gi\u1EA3m 35% ch\u1EC9 s\u1ED1 Contact-per-Transaction d\xF9 l\u01B0\u1EE3ng ng\u01B0\u1EDDi d\xF9ng t\u0103ng m\u1EA1nh" },
        { category: "Th\u1EA9m \u0111\u1ECBnh Tr\u01B0\u1EDBc Ra m\u1EAFt", indicators: "100% t\xEDnh n\u0103ng l\u1EDBn \u0111\u01B0\u1EE3c ki\u1EC3m tra Supportability Checklist tr\u01B0\u1EDBc Go-live" }
      ],
      outro: "S\u1ED1 li\u1EC7u gi\u1EA3m l\u01B0\u1EE3ng ticket v\xE0 th\u1EDDi gian ph\xE1t hi\u1EC7n s\u1EF1 c\u1ED1 \u0111\u01B0\u1EE3c theo d\xF5i li\xEAn t\u1EE5c sau m\u1ED7i b\u1EA3n c\u1EADp nh\u1EADt \u1EE9ng d\u1EE5ng."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Chi\u1EBFn l\u01B0\u1EE3c Ti\u1EBFng n\xF3i Kh\xE1ch h\xE0ng l\xE0m c\u1EA7u n\u1ED1i d\u1EEF li\u1EC7u gi\u1EEFa kh\xE1ch h\xE0ng, t\u1ED5ng \u0111\xE0i v\xE0 kh\u1ED1i S\u1EA3n ph\u1EA9m \u2013 C\xF4ng ngh\u1EC7, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc d\u1EEF li\u1EC7u VoC", desc: "X\xE2y d\u1EF1ng b\u1ED9 VoC Taxonomy 3 t\u1EA7ng b\u1EA3o \u0111\u1EA3m ng\xF4n ng\u1EEF ph\xE2n lo\u1EA1i th\u1ED1ng nh\u1EA5t gi\u1EEFa CSKH v\xE0 Product." },
        { role: "X\xE2y h\u1EC7 th\u1ED1ng c\u1EA3nh b\xE1o", desc: "Thi\u1EBFt l\u1EADp Dashboard realtime v\xE0 c\u01A1 ch\u1EBF ph\xE1t hi\u1EC7n s\u1EF1 c\u1ED1 di\u1EC7n r\u1ED9ng d\u01B0\u1EDBi 15 ph\xFAt." },
        { role: "Thuy\u1EBFt ph\u1EE5c b\u1EB1ng ROI", desc: "Quy \u0111\u1ED5i c\xE1c b\u1EA5t ti\u1EC7n UX th\xE0nh gi\u1EDD c\xF4ng v\xE0 chi ph\xED ph\u1EE5c v\u1EE5 \u0111\u1EC3 th\xFAc \u0111\u1EA9y Product \u01B0u ti\xEAn s\u1EEDa." },
        { role: "\u0110i\u1EC1u ph\u1ED1i giao ban tu\u1EA7n", desc: "Ch\u1EE7 tr\xEC phi\xEAn CSKH \u2013 Product Review kh\xF3a cam k\u1EBFt x\u1EED l\xFD 200+ \u0111i\u1EC3m ngh\u1EBDn qua Jira." },
        { role: "Ki\u1EC3m so\xE1t Shift-Left", desc: "Tham gia g\xF3p \xFD b\u1EA3n thi\u1EBFt k\u1EBF s\u1EDBm \u0111\u1EC3 ng\u0103n l\u1ED7i ph\xE1t sinh tr\u01B0\u1EDBc khi t\xEDnh n\u0103ng ra th\u1ECB tr\u01B0\u1EDDng." },
        { role: "Kh\xE9p k\xEDn ph\u1EA3n h\u1ED3i", desc: "X\xE2y lu\u1ED3ng th\xF4ng b\xE1o ng\u01B0\u1EE3c t\u1EDBi kh\xE1ch h\xE0ng khi g\xF3p \xFD c\u1EE7a h\u1ECD \u0111\u01B0\u1EE3c hi\u1EC7n th\u1EF1c h\xF3a." },
        { role: "Nu\xF4i d\u01B0\u1EE1ng v\u0103n h\xF3a s\u1ED1", desc: "Hu\u1EA5n luy\u1EC7n Agent hi\u1EC3u gi\xE1 tr\u1ECB c\u1EE7a vi\u1EC7c g\u1EAFn nh\xE3n chu\u1EA9n x\xE1c nh\u01B0 \u0111\xF3ng g\xF3p c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m." }
      ]
    },
    expectedOutcomes: {
      intro: "V\xF2ng l\u1EB7p VoC \u2013 Product bi\u1EBFn ph\xF2ng CSKH th\xE0nh \u0111\u1ED9ng c\u01A1 c\u1EA3i ti\u1EBFn ch\u1EA5t l\u01B0\u1EE3ng s\u1EA3n ph\u1EA9m m\u1EA1nh m\u1EBD nh\u1EA5t trong doanh nghi\u1EC7p:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Thi\u1EBFt l\u1EADp quan h\u1EC7 \u0111\u1ED1i t\xE1c chi\u1EBFn l\u01B0\u1EE3c b\xECnh \u0111\u1EB3ng, d\u1EF1a tr\xEAn d\u1EEF li\u1EC7u gi\u1EEFa CSKH, Product v\xE0 Engineering." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Gi\u1EA3m 40% ticket l\u1ED7i h\u1EC7 th\u1ED1ng v\xE0 ph\xE1t hi\u1EC7n bi\u1EBFn c\u1ED1 di\u1EC7n r\u1ED9ng d\u01B0\u1EDBi 15 ph\xFAt tr\u01B0\u1EDBc khi qu\xE1 t\u1EA3i." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent kh\xF4ng c\xF2n b\u1EA5t l\u1EF1c tr\u1EA3 l\u1EDDi m\xE3i m\u1ED9t l\u1ED7i c\u0169; th\u1EA5y r\xF5 ti\u1EBFng n\xF3i ghi nh\u1EADn c\u1EE7a m\xECnh t\u1EA1o ra thay \u0111\u1ED5i." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "T\xEDch h\u1EE3p li\u1EC1n m\u1EA1ch CRM\u2013Jira v\xE0 Dashboard c\u1EA3nh b\xE1o gai l\u1ED7i t\u1EF1 \u0111\u1ED9ng theo t\u1EEBng phi\xEAn b\u1EA3n App." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Tr\u1EA3i nghi\u1EC7m \u1EE9ng d\u1EE5ng m\u01B0\u1EE3t m\xE0 h\u01A1n m\u1ED7i tu\u1EA7n qua h\u01A1n 200 c\u1EA3i ti\u1EBFn UX/UI th\u1EF1c ch\u1EA5t." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m l\u1EDBn chi ph\xED t\u1ED5ng \u0111\xE0i nh\u1EDD s\u1EEDa l\u1ED7i t\u1EADn g\u1ED1c thay v\xEC li\xEAn t\u1EE5c tuy\u1EC3n th\xEAm ng\u01B0\u1EDDi \u0111i xin l\u1ED7i." }
      ],
      outro: "C\u01A1 ch\u1EBF Closed-Loop VoC tr\u1EDF th\xE0nh quy tr\xECnh ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban chu\u1EA9n m\u1EF1c duy tr\xEC xuy\xEAn su\u1ED1t v\xF2ng \u0111\u1EDDi s\u1EA3n ph\u1EA9m."
    },
    philosophy: {
      paragraphs: [
        "S\u1EF1 h\u1ED7 tr\u1EE3 kh\xE1ch h\xE0ng t\u1ED1t nh\u1EA5t l\xE0 khi\u1EBFn kh\xE1ch h\xE0ng kh\xF4ng bao gi\u1EDD ph\u1EA3i c\u1EA7n \u0111\u1EBFn b\u1ED9 ph\u1EADn h\u1ED7 tr\u1EE3 v\xEC l\u1ED7i s\u1EA3n ph\u1EA9m. N\u1EBFu t\u1ED5ng \u0111\xE0i su\u1ED1t ng\xE0y \u0111i xin l\u1ED7i cho c\xF9ng m\u1ED9t l\u1ED7i n\xFAt b\u1EA5m su\u1ED1t s\xE1u th\xE1ng, \u0111\xF3 kh\xF4ng ph\u1EA3i v\u1EA5n \u0111\u1EC1 c\u1EE7a nh\xE2n vi\xEAn CSKH \u2014 \u0111\xF3 l\xE0 s\u1EF1 \u0111\u1EE9t g\xE3y d\u1EEF li\u1EC7u gi\u1EEFa v\u1EADn h\xE0nh v\xE0 s\u1EA3n ph\u1EA9m.",
        "M\u1ED7i cu\u1ED9c g\u1ECDi than phi\u1EC1n c\u1EE7a kh\xE1ch h\xE0ng th\u1EF1c ch\u1EA5t l\xE0 m\u1ED9t b\u1EA3n b\xE1o c\xE1o ki\u1EC3m th\u1EED mi\u1EC5n ph\xED c\u1EF1c k\u1EF3 \u0111\u1EAFt gi\xE1. Tr\xE1ch nhi\u1EC7m c\u1EE7a ng\u01B0\u1EDDi l\xE0m CSKH chi\u1EBFn l\u01B0\u1EE3c l\xE0 gom h\xE0ng ngh\xECn l\u1EDDi than phi\u1EC1n r\u1EDDi r\u1EA1c \u1EA5y l\u1EA1i th\xE0nh m\u1ED9t b\u1EA3n \u0111\u1ED3 \u0111\u1ECBnh l\u01B0\u1EE3ng s\u1EAFc b\xE9n \u0111\u1EB7t l\xEAn b\xE0n \u0111\u1ED9i ng\u0169 ph\xE1t tri\u1EC3n s\u1EA3n ph\u1EA9m.",
        "Khi CSKH v\xE0 Product chung m\u1ED9t nh\u1ECBp \u0111\u1EADp d\u1EEF li\u1EC7u, c\u1EA3 hai s\u1EBD c\xF9ng t\u1EA1o ra nh\u1EEFng s\u1EA3n ph\u1EA9m t\u1EF1 gi\u1EA3i th\xEDch v\xE0 \xEDt l\u1ED7i \u0111\u1EBFn m\u1EE9c kh\xE1ch h\xE0ng ch\u1EC9 c\xF2n mu\u1ED1n g\u1EAFn b\xF3 l\xE2u d\xE0i."
      ],
      coreMessage: "L\u1EAFng nghe ti\u1EBFng n\xF3i th\u1EF1c \u0111\u1ECBa, li\xEAn t\u1EE5c ho\xE0n thi\u1EC7n s\u1EA3n ph\u1EA9m."
    }
  },
  p3_4: {
    subtitleEn: "Contact Center Crisis War-Room & AI Churn Prevention System",
    tagline: "K\xEDch ho\u1EA1t War-Room 10 ph\xFAt \u2013 Gi\u1EA3i t\u1ECFa Smart IVR \u2013 Ng\u0103n kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng \u2013 Gi\u1EA3m 30% r\u1EDDi b\u1ECF sau s\u1EF1 c\u1ED1.",
    overview: [
      "\u1EE8ng ph\xF3 kh\u1EE7ng ho\u1EA3ng v\xE0 ki\u1EC3m so\xE1t kh\xE1ch h\xE0ng r\u1EDDi b\u1ECF l\xE0 d\u1EF1 \xE1n ki\u1EBFn t\u1EA1o h\u1EC7 th\u1ED1ng ph\xF2ng th\u1EE7 kh\u1EA9n c\u1EA5p cho Contact Center tr\u01B0\u1EDBc c\xE1c s\u1EF1 c\u1ED1 gi\xE1n \u0111o\u1EA1n h\u1EC7 th\u1ED1ng nghi\xEAm tr\u1ECDng (thanh to\xE1n treo, s\u1EADp m\u1EA1ng, b\u1EA3o m\u1EADt, l\u1ED7i di\u1EC7n r\u1ED9ng), \u0111\u1ED3ng th\u1EDDi ch\u1EE7 \u0111\u1ED9ng khoanh v\xF9ng gi\u1EEF ch\xE2n nh\xF3m kh\xE1ch h\xE0ng c\xF3 nguy c\u01A1 r\u1EDDi b\u1ECF cao (High Churn Risk) sau s\u1EF1 c\u1ED1.",
      "\u0110i\u1EC3m \u0111\u1ED9t ph\xE1 c\u1EE7a d\u1EF1 \xE1n l\xE0 m\xF4 h\xECnh ph\u1ED1i h\u1EE3p hai t\u1EA7ng: T\u1EA7ng ph\u1EA3n \u1EE9ng t\u1EE9c th\xEC k\xEDch ho\u1EA1t War-Room li\xEAn ph\xF2ng ban (CSKH \u2013 IT \u2013 PR \u2013 Ph\xE1p l\xFD) trong v\xF2ng 10 ph\xFAt k\u1EBFt h\u1EE3p \u0111\u1EA9y th\xF4ng b\xE1o ch\u1EE7 \u0111\u1ED9ng qua Smart IVR/App Push; v\xE0 T\u1EA7ng ph\u1EE5c h\u1ED3i th\xF4ng minh \u1EE9ng d\u1EE5ng thu\u1EADt to\xE1n AI Churn Prediction ch\u1EA5m \u0111i\u1EC3m r\u1EE7i ro \u0111\u1EC3 ch\u0103m s\xF3c \u0111\u1EC1n b\xF9 tr\xFAng \u0111\xEDch.",
      "V\u1EDBi vai tr\xF2 Ch\u1EC9 huy \u1EE8ng ph\xF3 Kh\u1EE7ng ho\u1EA3ng D\u1ECBch v\u1EE5, tr\u1ECDng t\xE2m l\xE0 gi\u1EEF v\u1EEFng k\u1EF7 lu\u1EADt th\xF4ng tin d\u01B0\u1EDBi \xE1p l\u1EF1c l\u01B0u l\u01B0\u1EE3ng t\u0103ng g\u1EA5p 20 l\u1EA7n b\xECnh th\u01B0\u1EDDng, x\u1EED l\xFD 100% s\u1EF1 c\u1ED1 l\u1EDBn kh\xF4ng \u0111\u1EC3 b\xF9ng ph\xE1t kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng v\xE0 k\xE9o gi\u1EA3m 30% t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5 sau bi\u1EBFn c\u1ED1."
    ],
    context: {
      intro: "Khi x\u1EA3y ra s\u1EF1 c\u1ED1 gi\xE1n \u0111o\u1EA1n h\u1EC7 th\u1ED1ng quy m\xF4 l\u1EDBn \u1EA3nh h\u01B0\u1EDFng h\xE0ng tr\u0103m ngh\xECn ng\u01B0\u1EDDi d\xF9ng c\xF9ng l\xFAc, Contact Center ph\u1EA3i \u0111\u1ED1i di\u1EC7n v\u1EDBi 7 hi\u1EC3m h\u1ECDa d\xE2y chuy\u1EC1n:",
      challenges: [
        "L\u01B0u l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi v\xE0 tin nh\u1EAFn \u0111\u1ED5 v\u1EC1 t\u0103ng v\u1ECDt g\u1EA5p 15\u201320 l\u1EA7n ch\u1EC9 trong v\xE0i ph\xFAt, l\xE0m t\xEA li\u1EC7t to\xE0n b\u1ED9 h\xE0ng \u0111\u1EE3i t\u1ED5ng \u0111\xE0i.",
        "C\xE1c b\u1ED9 ph\u1EADn CSKH, K\u1EF9 thu\u1EADt, PR v\xE0 Ph\xE1p l\xFD l\xFAng t\xFAng h\u1ECDp b\xE0n r\u1EDDi r\u1EA1c, m\u1EA5t h\xE0ng gi\u1EDD m\u1EDBi th\u1ED1ng nh\u1EA5t \u0111\u01B0\u1EE3c h\u01B0\u1EDBng x\u1EED l\xFD v\xE0 th\xF4ng \u0111i\u1EC7p.",
        "Kh\xE1ch h\xE0ng b\u1ECB treo giao d\u1ECBch ti\u1EC1n b\u1EA1c ho\u1EA3ng lo\u1EA1n l\xEAn m\u1EA1ng x\xE3 h\u1ED9i \u0111\u0103ng b\xE0i ti\xEAu c\u1EF1c, nguy c\u01A1 b\xF9ng n\u1ED5 kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng di\u1EC7n r\u1ED9ng.",
        "Ch\xEDnh s\xE1ch \u0111\u1EC1n b\xF9 ho\u1EB7c tr\u1EA5n an ban \u0111\u1EA7u \xE1p d\u1EE5ng d\xE0n tr\u1EA3i thi\u1EBFu tr\u1ECDng t\xE2m, v\u1EEBa t\u1ED1n ng\xE2n s\xE1ch v\u1EEBa kh\xF4ng gi\u1EEF \u0111\u01B0\u1EE3c \u0111\xFAng nh\xF3m kh\xE1ch VIP b\u1ECB \u1EA3nh h\u01B0\u1EDFng n\u1EB7ng.",
        "Sau khi k\u1EF9 thu\u1EADt \u0111\xE3 kh\u1EAFc ph\u1EE5c xong l\u1ED7i, t\u1ED5ng \u0111\xE0i v\u1EABn ng\u1EADp trong h\xE0ng ch\u1EE5c ngh\xECn ticket t\u1ED3n \u0111\u1ECDng v\xE0 d\u01B0 ch\u1EA5n b\u1EA5t m\xE3n k\xE9o d\xE0i nhi\u1EC1u tu\u1EA7n.",
        'Kh\xF4ng nh\u1EADn di\u1EC7n \u0111\u01B0\u1EE3c nh\u1EEFng kh\xE1ch h\xE0ng "im l\u1EB7ng r\u1EDDi b\u1ECF" (Silent Churn) \u2014 h\u1ECD kh\xF4ng g\u1ECDi t\u1ED5ng \u0111\xE0i ch\u1EEDi m\u1EAFng nh\u01B0ng \xE2m th\u1EA7m g\u1EE1 \u1EE9ng d\u1EE5ng sau s\u1EF1 c\u1ED1.',
        "T\xE2m l\xFD \u0111\u1ED9i ng\u0169 Agent tuy\u1EBFn \u0111\u1EA7u ki\u1EC7t qu\u1EC7 khi li\xEAn t\u1EE5c ph\u1EA3i h\u1EE9ng ch\u1ECBu c\u01A1n gi\u1EADn d\u1EEF m\xE0 kh\xF4ng bi\u1EBFt ti\u1EBFn \u0111\u1ED9 s\u1EEDa l\u1ED7i th\u1EF1c s\u1EF1."
      ],
      challengeTitles: [
        "Tr\xE0n t\u1EA3i g\u1EA5p 20 l\u1EA7n",
        "Ph\u1ED1i h\u1EE3p ch\u1EADm tr\u1EC5",
        "Nguy c\u01A1 b\xE3o m\u1EA1ng",
        "\u0110\u1EC1n b\xF9 thi\u1EBFu tr\xFAng",
        "T\u1ED3n \u0111\u1ECDng k\xE9o d\xE0i",
        "R\u1EDDi b\u1ECF trong im l\u1EB7ng",
        "Ki\u1EC7t s\u1EE9c tuy\u1EBFn \u0111\u1EA7u"
      ],
      conclusion: "C\u1EA7n thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF War-Room k\xEDch ho\u1EA1t trong 10 ph\xFAt, x\u1EA3 t\u1EA3i ch\u1EE7 \u0111\u1ED9ng qua Smart IVR/App Push v\xE0 v\u1EADn h\xE0nh m\xF4 h\xECnh AI Churn Prediction gi\u1EEF ch\xE2n nh\xF3m r\u1EE7i ro cao."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1c \u0111\u1ED9 War-Room",
        items: [
          "Thi\u1EBFt l\u1EADp quy tr\xECnh k\xEDch ho\u1EA1t ph\xF2ng ch\u1EC9 huy War-Room li\xEAn ph\xF2ng ban (CSKH \u2013 IT \u2013 PR \u2013 Ph\xE1p l\xFD) trong v\xF2ng \u2264 10 ph\xFAt khi x\u1EA3y ra s\u1EF1 c\u1ED1 P1.",
          "\u0110\u1EA9y th\xF4ng b\xE1o x\xE1c nh\u1EADn v\xE0 c\u1EADp nh\u1EADt ti\u1EBFn \u0111\u1ED9 ch\u1EE7 \u0111\u1ED9ng qua Smart IVR, App Push v\xE0 Banner Chatbot trong 15 ph\xFAt \u0111\u1EA7u.",
          "X\u1EED l\xFD an to\xE0n 100% s\u1EF1 c\u1ED1 l\u1EDBn m\xE0 kh\xF4ng \u0111\u1EC3 ph\xE1t sinh kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng b\xF9ng ph\xE1t ngo\xE0i ki\u1EC3m so\xE1t."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu gi\u1EEF ch\xE2n & ki\u1EC3m so\xE1t Churn",
        items: [
          "\u1EE8ng d\u1EE5ng m\xF4 h\xECnh AI Churn Prediction ch\u1EA5m \u0111i\u1EC3m r\u1EE7i ro r\u1EDDi b\u1ECF theo th\u1EDDi gian th\u1EF1c cho to\xE0n b\u1ED9 t\u1EADp kh\xE1ch h\xE0ng b\u1ECB \u1EA3nh h\u01B0\u1EDFng s\u1EF1 c\u1ED1.",
          "Tri\u1EC3n khai k\u1ECBch b\u1EA3n ch\u0103m s\xF3c \u0111\u1EC1n b\xF9, ho\xE0n ph\xED v\xE0 g\u1ECDi \u0111i\u1EC7n tri \xE2n \u0111\xEDch danh nh\xF3m VIP/High-Risk Detractor.",
          "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5 (Post-incident Churn Rate) so v\u1EDBi c\xE1c \u0111\u1EE3t s\u1EF1 c\u1ED1 tr\u01B0\u1EDBc \u0111\xF3."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ph\u1EE5c h\u1ED3i v\u1EADn h\xE0nh",
        items: [
          "C\u1EAFt gi\u1EA3m 70% cu\u1ED9c g\u1ECDi r\xE1c h\u1ECFi ti\u1EBFn \u0111\u1ED9 nh\u1EDD th\xF4ng b\xE1o t\u1EF1 \u0111\u1ED9ng \u0111\xFAng ng\u01B0\u1EDDi b\u1ECB \u1EA3nh h\u01B0\u1EDFng.",
          "D\u1ECDn d\u1EB9p to\xE0n b\u1ED9 ticket t\u1ED3n \u0111\u1ECDng v\xE0 kh\xF4i ph\u1EE5c SLA b\xECnh th\u01B0\u1EDDng trong v\xF2ng 24 gi\u1EDD sau khi h\u1EC7 th\u1ED1ng xanh tr\u1EDF l\u1EA1i.",
          "B\u1EA3o v\u1EC7 uy t\xEDn th\u01B0\u01A1ng hi\u1EC7u v\xE0 bi\u1EBFn tr\u1EA3i nghi\u1EC7m x\u1EED l\xFD kh\u1EE7ng ho\u1EA3ng th\xE0nh \u0111i\u1EC3m c\u1ED9ng v\u1EC1 tr\xE1ch nhi\u1EC7m minh b\u1EA1ch."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt l\u1EADp b\u1ED9 m\xE1y War-Room 10 ph\xFAt & giao th\u1EE9c li\xEAn ph\xF2ng ban",
        intro: "\u0110\u1EB7t s\u1EB5n c\u1EA5u tr\xFAc ch\u1EC9 huy kh\u1EA9n c\u1EA5p \u0111\u1EC3 m\u1ECDi \u0111\u1EA7u m\u1ED1i v\xE0o v\u1ECB tr\xED t\xE1c chi\u1EBFn ngay khi chu\xF4ng b\xE1o \u0111\u1ED9ng reo.",
        tasks: [
          "Th\xE0nh l\u1EADp Ban ch\u1EC9 huy War-Room g\u1ED3m 5 vai tr\xF2 c\u1ED1 \u0111\u1ECBnh: Crisis Commander (CSKH), Tech Lead (IT), PR/Comms Lead, Legal Counsel v\xE0 Executive Sponsor.",
          'Thi\u1EBFt l\u1EADp n\xFAt b\u1EA5m "Red Alert" v\xE0 ph\xF2ng h\u1ECDp tr\u1EF1c tuy\u1EBFn c\u1ED1 \u0111\u1ECBnh lu\xF4n m\u1EDF s\u1EB5n k\xE8m \u0111\u01B0\u1EDDng d\xE2y n\xF3ng n\u1ED9i b\u1ED9 b\u1ECF qua m\u1ECDi b\u01B0\u1EDBc \u0111\u1EB7t l\u1ECBch.',
          "Quy \u0111\u1ECBnh b\u1EA3ng nhi\u1EC7m v\u1EE5 10 ph\xFAt \u0111\u1EA7u ti\xEAn: IT x\xE1c \u0111\u1ECBnh ph\u1EA1m vi \u1EA3nh h\u01B0\u1EDFng \u2192 CSKH ch\u1EB7n t\u1EA3i t\u1ED5ng \u0111\xE0i \u2192 PR/Ph\xE1p l\xFD ch\u1ED1t th\xF4ng \u0111i\u1EC7p gi\u1EEF nh\u1ECBp.",
          "Thi\u1EBFt l\u1EADp b\u1EA3ng c\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i s\u1EF1 c\u1ED1 n\u1ED9i b\u1ED9 th\u1EDDi gian th\u1EF1c (Incident Status Page) hi\u1EC3n th\u1ECB tr\xEAn m\xE0n h\xECnh c\u1EE7a 100% nh\xE2n s\u1EF1.",
          "Chu\u1EA9n h\xF3a quy tr\xECnh b\xE0n giao ca ch\u1EC9 huy n\u1EBFu s\u1EF1 c\u1ED1 k\xE9o d\xE0i qu\xE1 4 gi\u1EDD ho\u1EB7c xuy\xEAn \u0111\xEAm."
        ],
        deliverable: "\u0110i\u1EC1u l\u1EC7 War-Room 10 ph\xFAt v\xE0 S\u01A1 \u0111\u1ED3 T\xE1c chi\u1EBFn Li\xEAn ph\xF2ng ban CSKH\u2013IT\u2013PR\u2013Ph\xE1p l\xFD."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng x\u1EA3 t\u1EA3i ch\u1EE7 \u0111\u1ED9ng Smart IVR & App Push",
        intro: "\u0110\u01B0a th\xF4ng tin \u0111\u1EBFn tay kh\xE1ch h\xE0ng tr\u01B0\u1EDBc khi h\u1ECD k\u1ECBp b\u1EF1c b\u1ED9i b\u1EA5m s\u1ED1 g\u1ECDi t\u1ED5ng \u0111\xE0i.",
        tasks: [
          "C\u1EA5u h\xECnh Smart IVR th\xF4ng minh: t\u1EF1 \u0111\u1ED9ng nh\u1EADn di\u1EC7n s\u1ED1 \u0111i\u1EC7n tho\u1EA1i kh\xE1ch h\xE0ng thu\u1ED9c v\xF9ng s\u1EF1 c\u1ED1 \u0111\u1EC3 ph\xE1t th\xF4ng b\xE1o ti\u1EBFn \u0111\u1ED9 c\xE1 nh\xE2n h\xF3a ngay gi\xE2y th\u1EE9 3.",
          "K\xEDch ho\u1EA1t th\xF4ng b\xE1o In-app Banner v\xE0 Push Notification \u0111\u1EA9y \u0111\xEDch danh t\u1EDBi nh\xF3m kh\xE1ch h\xE0ng c\xF3 giao d\u1ECBch b\u1ECB k\u1EB9t thay v\xEC spam to\xE0n b\u1ED9 ng\u01B0\u1EDDi d\xF9ng.",
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng Chatbot ghi nh\u1EADn t\u1EF1 \u0111\u1ED9ng m\xE3 giao d\u1ECBch l\u1ED7i v\xE0 cam k\u1EBFt th\u1EDDi \u0111i\u1EC3m h\u1EC7 th\u1ED1ng t\u1EF1 \u0111\u1ED9ng ho\xE0n ti\u1EC1n/x\u1EED l\xFD m\xE0 kh\xF4ng c\u1EA7n g\u1EB7p Agent.",
          'M\u1EDF k\xEAnh "C\u1EA3nh b\xE1o M\u1EA1ng x\xE3 h\u1ED9i" (Social Listening War-mode) tr\u1EF1c chi\u1EBFn 24/7 ph\u1EA3n h\u1ED3i nhanh c\xE1c b\xE0i \u0111\u0103ng b\u1EE9c x\xFAc tr\u01B0\u1EDBc khi lan truy\u1EC1n.',
          "Chuy\u1EC3n h\u01B0\u1EDBng nh\xE2n s\u1EF1 kh\u1ED1i v\u0103n ph\xF2ng h\u1ED7 tr\u1EE3 l\u1ECDc v\xE0 gom nh\xF3m x\u1EED l\xFD h\xE0ng lo\u1EA1t ticket c\xF9ng nguy\xEAn nh\xE2n."
        ],
        deliverable: "C\u01A1 ch\u1EBF X\u1EA3 t\u1EA3i Th\xF4ng minh Smart IVR/App Push v\xE0 Quy tr\xECnh Social Listening Kh\u1EA9n c\u1EA5p."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Tri\u1EC3n khai m\xF4 h\xECnh AI Churn Prediction khoanh v\xF9ng r\u1EE7i ro r\u1EDDi b\u1ECF",
        intro: "D\u1EF1 b\xE1o ch\xEDnh x\xE1c ai l\xE0 ng\u01B0\u1EDDi c\xF3 nguy c\u01A1 b\u1ECF \u0111i cao nh\u1EA5t sau s\u1EF1 c\u1ED1 \u0111\u1EC3 \u0111\u1EA7u t\u01B0 ngu\u1ED3n l\u1EF1c gi\u1EEF ch\xE2n h\u1EE3p l\xFD.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p Data Science x\xE2y d\u1EF1ng m\xF4 h\xECnh AI ch\u1EA5m \u0111i\u1EC3m Churn Risk d\u1EF1a tr\xEAn: gi\xE1 tr\u1ECB giao d\u1ECBch b\u1ECB l\u1ED7i, s\u1ED1 l\u1EA7n g\u1ECDi kh\xF4ng k\u1EBFt n\u1ED1i \u0111\u01B0\u1EE3c, \u0111i\u1EC3m c\u1EA3m x\xFAc Sentiment, t\u1EA7n su\u1EA5t d\xF9ng tr\u01B0\u1EDBc \u0111\xF3 v\xE0 h\u1EA1ng th\xE0nh vi\xEAn.",
          "Ph\xE2n t\u1EA7ng kh\xE1ch h\xE0ng \u1EA3nh h\u01B0\u1EDFng sau s\u1EF1 c\u1ED1 th\xE0nh 3 nh\xF3m \u01B0u ti\xEAn: \u0110\u1ECF (Nguy c\u01A1 r\u1EDDi b\u1ECF >70% / VIP), V\xE0ng (Trung b\xECnh) v\xE0 Xanh (Th\u1EA5p).",
          "Xu\u1EA5t t\u1EF1 \u0111\u1ED9ng danh s\xE1ch nh\xF3m \u0110\u1ECF ngay trong v\xF2ng 2 gi\u1EDD sau khi s\u1EF1 c\u1ED1 \u0111\u01B0\u1EE3c kh\u1EAFc ph\u1EE5c \u0111\u1EC3 chuy\u1EC3n sang \u0111\u1ED9i Ch\u0103m s\xF3c Ph\u1EE5c h\u1ED3i.",
          "Theo d\xF5i ch\u1EC9 s\u1ED1 h\xE0nh vi 7 ng\xE0y sau s\u1EF1 c\u1ED1 (t\u1EA7n su\u1EA5t m\u1EDF app, giao d\u1ECBch l\u1EA1i) \u0111\u1EC3 c\u1EADp nh\u1EADt l\u1EA1i \u0111i\u1EC3m r\u1EE7i ro theo th\u1EDDi gian th\u1EF1c.",
          "Lo\u1EA1i b\u1ECF ph\u01B0\u01A1ng ph\xE1p \u0111\u1EC1n b\xF9 c\xE0o b\u1EB1ng k\xE9m hi\u1EC7u qu\u1EA3, t\u1EADp trung \u0111\xFAng ng\u01B0\u1EDDi ch\u1ECBu t\u1ED5n th\u1EA5t tr\u1EA3i nghi\u1EC7m th\u1EADt."
        ],
        note: "M\xF4 h\xECnh k\u1EBFt h\u1EE3p c\u1EA3 d\u1EEF li\u1EC7u giao d\u1ECBch t\xE0i ch\xEDnh l\u1EABn d\u1EA5u hi\u1EC7u \u1EE9c ch\u1EBF tr\xEAn k\xEAnh t\u01B0\u01A1ng t\xE1c (g\u1ECDi nh\u1EE1 nhi\u1EC1u l\u1EA7n, chat gi\u1EADn d\u1EEF).",
        deliverable: "M\xF4 h\xECnh AI Churn Prediction H\u1EADu s\u1EF1 c\u1ED1 v\xE0 Danh s\xE1ch Ph\xE2n t\u1EA7ng Ch\u0103m s\xF3c Gi\u1EEF ch\xE2n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Thi\u1EBFt k\u1EBF k\u1ECBch b\u1EA3n \u0111\u1EC1n b\xF9 thi\u1EC7n ch\xED & chi\u1EBFn d\u1ECBch gi\u1EEF ch\xE2n ch\u1EE7 \u0111\u1ED9ng",
        intro: "H\xE0nh \u0111\u1ED9ng thi\u1EBFt th\u1EF1c h\xF3a gi\u1EA3i c\u01A1n gi\u1EADn v\xE0 kh\xF4i ph\u1EE5c ni\u1EC1m tin th\u01B0\u01A1ng hi\u1EC7u ngay sau bi\u1EBFn c\u1ED1.",
        tasks: [
          "X\xE2y d\u1EF1ng Ma tr\u1EADn G\xF3i Ph\u1EE5c h\u1ED3i (Service Recovery Packages) \u0111\u01B0\u1EE3c ph\xEA duy\u1EC7t s\u1EB5n ng\xE2n s\xE1ch theo c\u1EA5p \u0111\u1ED9 thi\u1EC7t h\u1EA1i: T\u1EEB Th\u01B0 xin l\u1ED7i ch\xE2n th\xE0nh \u2192 Ho\xE0n ph\xED t\u1EE9c th\xEC \u2192 Voucher tri \xE2n c\xE1 nh\xE2n h\xF3a \u2192 Qu\xE0 t\u1EB7ng VIP.",
          "Tri\u1EC3n khai \u0111\u1ED9i ng\u0169 Senior Agent th\u1EF1c hi\u1EC7n cu\u1ED9c g\u1ECDi xin l\u1ED7i \u0111\xEDch danh (Executive/Care Apology Call) cho 100% kh\xE1ch VIP v\xE0 nh\xF3m \u0110\u1ECF trong 24 gi\u1EDD.",
          "T\u1EF1 \u0111\u1ED9ng ch\u1EA1y l\u1EC7nh ho\xE0n ti\u1EC1n/b\xF9 quy\u1EC1n l\u1EE3i h\xE0ng lo\u1EA1t (Bulk Compensation) cho nh\xF3m V\xE0ng k\xE8m tin nh\u1EAFn x\xE1c nh\u1EADn minh b\u1EA1ch.",
          "Chu\u1EA9n b\u1ECB k\u1ECBch b\u1EA3n gi\u1EA3i \u0111\xE1p th\u1EA5u c\u1EA3m cho nh\u1EEFng kh\xE1ch h\xE0ng y\xEAu c\u1EA7u \u0111\xF3ng t\xE0i kho\u1EA3n, bi\u1EBFn cu\u1ED9c g\u1ECDi h\u1EE7y th\xE0nh c\u01A1 h\u1ED9i gi\u1EEF l\u1EA1i b\u1EB1ng gi\u1EA3i ph\xE1p thi\u1EBFt th\u1EF1c.",
          "\u0110\u1EA3m b\u1EA3o m\u1ECDi l\u1EDDi h\u1EE9a b\xF9 \u0111\u1EAFp \u0111\u01B0a ra \u0111\u1EC1u \u0111\u01B0\u1EE3c th\u1EF1c hi\u1EC7n \u0111\xFAng h\u1EA1n 100%."
        ],
        deliverable: "Ma tr\u1EADn G\xF3i \u0110\u1EC1n b\xF9 Thi\u1EC7n ch\xED Ph\xEA duy\u1EC7t S\u1EB5n v\xE0 K\u1ECBch b\u1EA3n C\u1EE9u v\xE3n Nh\xF3m \u0110\u1ECF/VIP."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Qu\u1EA3n tr\u1ECB truy\u1EC1n th\xF4ng nh\u1EA5t qu\xE1n & ng\u0103n ch\u1EB7n kh\u1EE7ng ho\u1EA3ng d\u01B0 lu\u1EADn",
        intro: "Ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD c\xE2u ch\u1EEF v\xE0 th\xE1i \u0111\u1ED9 th\u01B0\u01A1ng hi\u1EC7u gi\u1EEFa b\xE3o d\u01B0 lu\u1EADn m\u1EA1ng x\xE3 h\u1ED9i.",
        tasks: [
          "Ph\u1ED1i h\u1EE3p PR v\xE0 Ph\xE1p l\xFD so\u1EA1n th\u1EA3o b\u1ED9 Q&A c\xF4ng khai c\u1EADp nh\u1EADt t\u1EEBng gi\u1EDD cho Fanpage, B\xE1o ch\xED v\xE0 C\u1ED9ng \u0111\u1ED3ng ng\u01B0\u1EDDi d\xF9ng.",
          "Th\u1ED1ng nh\u1EA5t quy t\u1EAFc tr\u1EA3 l\u1EDDi c\u1ED9ng \u0111\u1ED3ng: Nh\u1EADn tr\xE1ch nhi\u1EC7m r\xF5 r\xE0ng \u2013 N\xEAu gi\u1EA3i ph\xE1p b\u1EA3o v\u1EC7 ti\u1EC1n/d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng \u2013 C\u1EADp nh\u1EADt m\u1ED1c th\u1EDDi gian c\u1EE5 th\u1EC3.",
          "Trang b\u1ECB b\u1ED9 h\u01B0\u1EDBng d\u1EABn x\u1EED l\xFD kh\u1EE7ng ho\u1EA3ng cho \u0111\u1ED9i ng\u0169 Moderator c\u1ED9ng \u0111\u1ED3ng \u0111\u1EC3 ph\xE2n bi\u1EC7t kh\xE1ch th\u1EADt g\u1EB7p l\u1ED7i v\u1EDBi t\xE0i kho\u1EA3n k\xEDch \u0111\u1ED9ng tin gi\u1EA3.",
          "Ch\u1EE7 \u0111\u1ED9ng li\xEAn h\u1EC7 m\u1EDDi \u0111\u1ED1i tho\u1EA1i ri\xEAng (DM/Call) \u0111\u1ED1i v\u1EDBi c\xE1c KOL ho\u1EB7c kh\xE1ch h\xE0ng c\xF3 b\xE0i \u0111\u0103ng t\u01B0\u01A1ng t\xE1c cao \u0111\u1EC3 gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m.",
          "\u0110\xF3ng b\u0103ng c\xE1c chi\u1EBFn d\u1ECBch qu\u1EA3ng c\xE1o b\xE1n h\xE0ng r\u1EA7m r\u1ED9 kh\xF4ng ph\xF9 h\u1EE3p ngay trong th\u1EDDi \u0111i\u1EC3m \u0111ang g\u1EB7p s\u1EF1 c\u1ED1 d\u1ECBch v\u1EE5."
        ],
        deliverable: "B\u1ED9 Quy chu\u1EA9n Ph\xE1t ng\xF4n C\u1ED9ng \u0111\u1ED3ng Kh\u1EA9n c\u1EA5p v\xE0 Quy tr\xECnh \u0110\xF3ng b\u0103ng Chi\u1EBFn d\u1ECBch Ph\xF9 h\u1EE3p."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "D\u1ECDn d\u1EB9p t\u1ED3n \u0111\u1ECDng th\u1EA7n t\u1ED1c & ch\u0103m s\xF3c \u1ED5n \u0111\u1ECBnh t\xE2m l\xFD Agent",
        intro: "\u0110\u01B0a b\u1ED9 m\xE1y t\u1ED5ng \u0111\xE0i tr\u1EDF v\u1EC1 qu\u1EF9 \u0111\u1EA1o b\xECnh th\u01B0\u1EDDng nhanh nh\u1EA5t m\xE0 kh\xF4ng l\xE0m ki\u1EC7t s\u1EE9c nh\xE2n s\u1EF1.",
        tasks: [
          "K\xEDch ho\u1EA1t c\xF4ng c\u1EE5 tr\u1EA3 l\u1EDDi v\xE0 \u0111\xF3ng h\xE0ng lo\u1EA1t (Bulk Resolution) cho c\xE1c ticket c\xF9ng h\u1ECFi v\u1EC1 s\u1EF1 c\u1ED1 \u0111\xE3 kh\u1EAFc ph\u1EE5c xong k\xE8m x\xE1c nh\u1EADn k\u1EBFt qu\u1EA3.",
          "T\u1ED5 ch\u1EE9c ca t\u0103ng c\u01B0\u1EDDng linh ho\u1EA1t c\xF3 ph\u1EE5 c\u1EA5p kh\u1EA9n c\u1EA5p v\xE0 ch\u1EBF \u0111\u1ED9 ngh\u1EC9 b\xF9 h\u1EE3p l\xFD cho \u0111\u1ED9i ng\u0169 tr\u1EF1c chi\u1EBFn War-Room.",
          "Cung c\u1EA5p m\u1EABu c\xE2u tr\u1EA5n an nhanh v\xE0 quy\u1EC1n chuy\u1EC3n c\u1EA5p th\u1EB3ng c\xE1c ca \u0111e d\u1ECDa ph\xE1p l\xFD cho T\u1ED5 chuy\xEAn tr\xE1ch.",
          "T\u1ED5 ch\u1EE9c h\u1ECDp ng\u1EAFn \u0111\u1ED9ng vi\xEAn, ghi nh\u1EADn v\xE0 gi\u1EA3i t\u1ECFa t\xE2m l\xFD t\u1EADp th\u1EC3 ngay khi v\u01B0\u1EE3t qua \u0111\u1EC9nh b\xE3o.",
          "Theo d\xF5i ch\u1EC9 s\u1ED1 SLA v\xE0 Backlog t\u1EEBng gi\u1EDD cho t\u1EDBi khi v\u1EC1 m\u1EE9c xanh chu\u1EA9n."
        ],
        deliverable: "Quy tr\xECnh Gi\u1EA3i t\u1ECFa Backlog Kh\u1EA9n c\u1EA5p 24h v\xE0 Ch\xEDnh s\xE1ch H\u1ED7 tr\u1EE3 Nh\xE2n s\u1EF1 Tr\u1EF1c chi\u1EBFn."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ki\u1EC3m to\xE1n Post-mortem & \u0111o l\u01B0\u1EDDng t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n 30 ng\xE0y",
        intro: "\u0110\xE1nh gi\xE1 hi\u1EC7u qu\u1EA3 gi\u1EEF ch\xE2n th\u1EF1c s\u1EF1 c\u1EE7a chi\u1EBFn d\u1ECBch h\u1EADu s\u1EF1 c\u1ED1 v\xE0 b\u1ECBt l\u1ED7 h\u1ED5ng h\u1EC7 th\u1ED1ng l\xE2u d\xE0i.",
        tasks: [
          "So s\xE1nh t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF sau 30 ng\xE0y c\u1EE7a nh\xF3m \u0111\u01B0\u1EE3c AI Churn khoanh v\xF9ng ch\u0103m s\xF3c so v\u1EDBi nh\xF3m \u0111\u1ED1i ch\u1EE9ng.",
          "Ch\u1EE7 tr\xEC phi\xEAn h\u1ECDp Post-mortem li\xEAn ph\xF2ng ban ph\xE2n t\xEDch to\xE0n b\u1ED9 d\xF2ng th\u1EDDi gian s\u1EF1 c\u1ED1: \u0111i\u1EC1u g\xEC \u0111\xE3 c\u1EE9u \u0111\u01B0\u1EE3c kh\xE1ch h\xE0ng, \u0111i\u1EC3m n\xE0o ph\u1EA3n \u1EE9ng c\xF2n ch\u1EADm.",
          "Theo d\xF5i ch\u1EB7t vi\u1EC7c ho\xE0n th\xE0nh c\xE1c cam k\u1EBFt s\u1EEDa l\u1ED7i g\u1ED1c t\u1EEB kh\u1ED1i K\u1EF9 thu\u1EADt nh\u1EB1m \u0111\u1EA3m b\u1EA3o s\u1EF1 c\u1ED1 t\u01B0\u01A1ng t\u1EF1 kh\xF4ng l\u1EB7p l\u1EA1i.",
          "Tinh ch\u1EC9nh l\u1EA1i tr\u1ECDng s\u1ED1 thu\u1EADt to\xE1n AI Churn Prediction d\u1EF1a tr\xEAn k\u1EBFt qu\u1EA3 th\u1EF1c t\u1EBF \u1EDF l\u1EA1i hay r\u1EDDi \u0111i sau \u0111\u1EE3t s\u1EF1 c\u1ED1.",
          "L\u01B0u tr\u1EEF to\xE0n b\u1ED9 h\u1ED3 s\u01A1 s\u1EF1 c\u1ED1 th\xE0nh Case Study hu\u1EA5n luy\u1EC7n cho c\xE1c \u0111\u1EE3t di\u1EC5n t\u1EADp qu\xFD ti\u1EBFp theo."
        ],
        deliverable: "B\xE1o c\xE1o \u0110o l\u01B0\u1EDDng Gi\u1EA3m Churn 30 ng\xE0y v\xE0 H\u1ED3 s\u01A1 Post-mortem Ng\u0103n ng\u1EEBa T\xE1i di\u1EC5n."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n k\u1EBFt h\u1EE3p k\u1EF7 lu\u1EADt ch\u1EC9 huy s\u1EF1 c\u1ED1 Incident Command System (ICS) v\u1EDBi khoa h\u1ECDc d\u1EEF li\u1EC7u d\u1EF1 b\xE1o r\u1EDDi b\u1ECF AI Churn Management.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "X\xE2y Khung War-Room", desc: "Thi\u1EBFt l\u1EADp quy ch\u1EBF 10 ph\xFAt, danh b\u1EA1 ch\u1EC9 huy v\xE0 ng\xE2n s\xE1ch ph\u1EE5c h\u1ED3i s\u1EB5n." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "C\u1EA5u h\xECnh X\u1EA3 t\u1EA3i & AI", desc: "T\xEDch h\u1EE3p Smart IVR nh\u1EADn di\u1EC7n v\xF9ng l\u1ED7i v\xE0 m\xF4 h\xECnh AI Churn Prediction." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "K\xEDch ho\u1EA1t T\xE1c chi\u1EBFn", desc: "H\u1ECDp War-Room trong 10 ph\xFAt, x\u1EA3 t\u1EA3i IVR/App v\xE0 ph\xE1t ng\xF4n nh\u1EA5t qu\xE1n." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Gi\u1EEF ch\xE2n \u0110\xEDch danh", desc: "G\u1ECDi xin l\u1ED7i VIP, b\u1ED3i ho\xE0n t\u1EF1 \u0111\u1ED9ng nh\xF3m r\u1EE7i ro \u0110\u1ECF/V\xE0ng trong 24 gi\u1EDD." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "\u0110o Churn & Post-mortem", desc: "Theo d\xF5i gi\u1EEF ch\xE2n 30 ng\xE0y, tinh ch\u1EC9nh AI v\xE0 kh\xF3a c\u1EA3i ti\u1EBFn k\u1EF9 thu\u1EADt g\u1ED1c." }
      ],
      outro: "Th\u01B0\u1EDBc \u0111o t\u1ED1i cao c\u1EE7a \u1EE9ng ph\xF3 kh\u1EE7ng ho\u1EA3ng kh\xF4ng ph\u1EA3i l\xE0 gi\u1EA5u nh\u1EB9m s\u1EF1 c\u1ED1, m\xE0 l\xE0 c\xE1ch th\u01B0\u01A1ng hi\u1EC7u b\u1EA3o v\u1EC7 kh\xE1ch h\xE0ng minh b\u1EA1ch nh\u1EA5t trong l\xFAc kh\xF3 kh\u0103n."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 ph\xF2ng tuy\u1EBFn kh\u1EE7ng ho\u1EA3ng \u0111\u01B0\u1EE3c ki\u1EC3m ch\u1EE9ng qua t\u1ED1c \u0111\u1ED9 ph\u1EA3n \u1EE9ng, s\u1EF1 an to\xE0n truy\u1EC1n th\xF4ng v\xE0 t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n sau s\u1EF1 c\u1ED1.",
      table: [
        { category: "T\u1ED1c \u0111\u1ED9 K\xEDch ho\u1EA1t War-Room", indicators: "\u2264 10 ph\xFAt t\u1EADp h\u1EE3p \u0111\u1EA7y \u0111\u1EE7 CSKH \u2013 IT \u2013 PR \u2013 Ph\xE1p l\xFD v\xE0o ch\u1EC9 huy" },
        { category: "An to\xE0n Kh\u1EE7ng ho\u1EA3ng Truy\u1EC1n th\xF4ng", indicators: "100% s\u1EF1 c\u1ED1 l\u1EDBn \u0111\u01B0\u1EE3c ki\u1EC3m so\xE1t \xEAm \u0111\u1EB9p, 0 kh\u1EE7ng ho\u1EA3ng b\xF9ng ph\xE1t" },
        { category: "Ki\u1EC3m so\xE1t Kh\xE1ch h\xE0ng R\u1EDDi b\u1ECF", indicators: "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5 (Churn Rate) sau c\xE1c s\u1EF1 c\u1ED1 l\u1EDBn" },
        { category: "Hi\u1EC7u qu\u1EA3 X\u1EA3 t\u1EA3i T\u1EF1 \u0111\u1ED9ng", indicators: "C\u1EAFt gi\u1EA3m 70% cu\u1ED9c g\u1ECDi h\u1ECFi ti\u1EBFn \u0111\u1ED9 nh\u1EDD Smart IVR & App Push \u0111\xEDch danh" },
        { category: "T\u1ED1c \u0111\u1ED9 Ch\u0103m s\xF3c Nh\xF3m \u0110\u1ECF", indicators: "100% nh\xF3m VIP & Nguy c\u01A1 Churn cao \u0111\u01B0\u1EE3c li\xEAn h\u1EC7 x\u1EED l\xFD trong 24 gi\u1EDD" },
        { category: "Ph\u1EE5c h\u1ED3i SLA T\u1ED5ng \u0111\xE0i", indicators: "D\u1ECDn d\u1EB9p Backlog v\xE0 \u0111\u01B0a SLA v\u1EC1 tr\u1EA1ng th\xE1i b\xECnh th\u01B0\u1EDDng trong \u2264 24 gi\u1EDD" },
        { category: "\u0110\u1ED9 ch\xEDnh x\xE1c AI Churn", indicators: "\u0110\u1EA1t \u2265 82% \u0111\u1ED9 chu\u1EA9n x\xE1c d\u1EF1 b\xE1o nh\xF3m kh\xE1ch h\xE0ng d\u1EC5 r\u1EDDi b\u1ECF nh\u1EA5t" }
      ],
      outro: "To\xE0n b\u1ED9 k\u1EBFt qu\u1EA3 gi\u1EA3m Churn 30 ng\xE0y \u0111\u01B0\u1EE3c x\xE1c nh\u1EADn b\u1EDFi \u0111\u1ED9i ng\u0169 Data Analytics \u0111\u1ED9c l\u1EADp sau m\u1ED7i s\u1EF1 c\u1ED1."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Ch\u1EC9 huy \u1EE8ng ph\xF3 Kh\u1EE7ng ho\u1EA3ng D\u1ECBch v\u1EE5 ch\u1ECBu tr\xE1ch nhi\u1EC7m t\u1ED1i cao v\u1EC1 m\u1EB7t tr\u1EADn kh\xE1ch h\xE0ng khi bi\u1EBFn c\u1ED1 x\u1EA3y ra, tr\u1ECDng tr\xE1ch g\u1ED3m:",
      items: [
        { role: "K\xEDch ho\u1EA1t War-Room", desc: "Ph\xE1t l\u1EC7nh t\u1EADp h\u1EE3p li\xEAn ph\xF2ng ban trong 10 ph\xFAt v\xE0 gi\u1EEF nh\u1ECBp b\xECnh t\u0129nh cho to\xE0n b\u1ED9 cu\u1ED9c h\u1ECDp ch\u1EC9 huy." },
        { role: "\u0110i\u1EC1u ph\u1ED1i x\u1EA3 t\u1EA3i", desc: "Ra quy\u1EBFt \u0111\u1ECBnh k\xEDch ho\u1EA1t Smart IVR, App Push v\xE0 th\xF4ng b\xE1o Chatbot d\u1EADp ngh\u1EBDn m\u1EA1ng t\u1ED5ng \u0111\xE0i." },
        { role: "B\u1EA3o v\u1EC7 th\u01B0\u01A1ng hi\u1EC7u", desc: "\u0110\u1ED3ng duy\u1EC7t th\xF4ng \u0111i\u1EC7p PR/Ph\xE1p l\xFD b\u1EA3o \u0111\u1EA3m trung th\u1EF1c, nh\u1EA5t qu\xE1n v\xE0 \u0111\u1EB7t quy\u1EC1n l\u1EE3i kh\xE1ch l\xEAn \u0111\u1EA7u." },
        { role: "Ch\u1EC9 \u0111\u1EA1o AI Churn", desc: "Khoanh v\xF9ng t\u1EADp kh\xE1ch h\xE0ng r\u1EE7i ro cao \u0111\u1EC3 ph\xE2n b\u1ED5 ngu\u1ED3n l\u1EF1c \u0111\u1EC1n b\xF9 v\xE0 g\u1ECDi \u0111i\u1EC7n c\u1EE9u v\xE3n \u0111\xFAng \u0111\xEDch." },
        { role: "Trao quy\u1EC1n tuy\u1EBFn \u0111\u1EA7u", desc: "C\u1EA5p ng\xE2n s\xE1ch thi\u1EC7n ch\xED t\u1EE9c th\xEC v\xE0 \u0111\u1EE9ng ra b\u1EA3o v\u1EC7 tinh th\u1EA7n nh\xE2n s\u1EF1 tr\u1EF1c chi\u1EBFn." },
        { role: "Ph\u1EE5c h\u1ED3i SLA", desc: "\u0110i\u1EC1u ph\u1ED1i d\u1ECDn s\u1EA1ch t\u1ED3n \u0111\u1ECDng ticket trong 24 gi\u1EDD sau khi h\u1EC7 th\u1ED1ng k\u1EF9 thu\u1EADt kh\u1EAFc ph\u1EE5c xong." },
        { role: "D\u1EABn d\u1EAFt Post-mortem", desc: "T\u1ED5ng k\u1EBFt trung th\u1EF1c b\xE0i h\u1ECDc s\u1EF1 c\u1ED1 \u0111\u1EC3 n\xE2ng c\u1EA5p n\u0103ng l\u1EF1c ph\xF2ng th\u1EE7 ng\xE0y c\xE0ng v\u1EEFng h\u01A1n." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng War-Room v\xE0 AI Churn Prevention bi\u1EBFn nh\u1EEFng bi\u1EBFn c\u1ED1 nguy hi\u1EC3m th\xE0nh ph\xE9p th\u1EED kh\u1EB3ng \u0111\u1ECBnh b\u1EA3n l\u0129nh v\xE0 uy t\xEDn th\u01B0\u01A1ng hi\u1EC7u:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "X\xE2y d\u1EF1ng b\u1ED9 m\xE1y ph\u1EA3n \u1EE9ng nhanh k\u1EF7 lu\u1EADt cao gi\u1EEFa CSKH, K\u1EF9 thu\u1EADt, PR v\xE0 Ph\xE1p ch\u1EBF." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "K\xEDch ho\u1EA1t War-Room trong 10 ph\xFAt; gi\u1EA3i t\u1ECFa ngh\u1EBDn c\u1EE5c b\u1ED9 v\xE0 ph\u1EE5c h\u1ED3i SLA trong 24 gi\u1EDD." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "\u0110\u1ED9i ng\u0169 tuy\u1EBFn \u0111\u1EA7u t\u1EF1 tin v\xEC c\xF3 k\u1ECBch b\u1EA3n chu\u1EA9n, th\xF4ng tin c\u1EADp nh\u1EADt t\u1EEBng gi\u1EDD v\xE0 ch\u1EC9 huy h\u1EADu thu\u1EABn." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "K\u1EBFt h\u1EE3p uy l\u1EF1c c\u1EE7a Smart IVR, App Push \u0111\xEDch danh v\xE0 thu\u1EADt to\xE1n AI Churn Prediction." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "C\u1EA3m th\u1EA5y \u0111\u01B0\u1EE3c t\xF4n tr\u1ECDng, b\u1EA3o v\u1EC7 t\xE0i s\u1EA3n/quy\u1EC1n l\u1EE3i s\xF2ng ph\u1EB3ng ngay c\u1EA3 khi h\u1EC7 th\u1ED1ng g\u1EB7p tr\u1EE5c tr\u1EB7c." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Gi\u1EA3m 30% Churn sau s\u1EF1 c\u1ED1 v\xE0 ng\u0103n ch\u1EB7n ho\xE0n to\xE0n 100% nguy c\u01A1 kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng \u0111\u1EAFt gi\xE1." }
      ],
      outro: "M\xF4 h\xECnh War-Room 10 ph\xFAt v\xE0 AI Churn Prevention \u0111\xE3 ch\u1EE9ng minh hi\u1EC7u qu\u1EA3 th\u1EF1c chi\u1EBFn qua nhi\u1EC1u s\u1EF1 c\u1ED1 quy m\xF4 tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng."
    },
    philosophy: {
      paragraphs: [
        "Kh\xE1ch h\xE0ng ho\xE0n to\xE0n c\xF3 th\u1EC3 tha th\u1EE9 cho m\u1ED9t s\u1EF1 c\u1ED1 k\u1EF9 thu\u1EADt ngo\xE0i \xFD mu\u1ED1n \u2014 nh\u01B0ng h\u1ECD s\u1EBD kh\xF4ng bao gi\u1EDD tha th\u1EE9 cho s\u1EF1 im l\u1EB7ng tr\u1ED1n tr\xE1nh, th\xE1i \u0111\u1ED9 \u0111\u1ED5 l\u1ED7i hay vi\u1EC7c \u0111\u1EC3 h\u1ECD t\u1EF1 xoay x\u1EDF trong hoang mang.",
        "C\xE1ch doanh nghi\u1EC7p \u0111\u1ED1i x\u1EED v\u1EDBi kh\xE1ch h\xE0ng trong 60 ph\xFAt \u0111en t\u1ED1i nh\u1EA5t c\u1EE7a m\u1ED9t s\u1EF1 c\u1ED1 s\u1EBD quy\u1EBFt \u0111\u1ECBnh th\u01B0\u01A1ng hi\u1EC7u \u0111\xF3 \u0111\u01B0\u1EE3c nh\u1EDB \u0111\u1EBFn nh\u01B0 m\u1ED9t k\u1EBB thi\u1EBFu tr\xE1ch nhi\u1EC7m hay m\u1ED9t \u0111\u1ED1i t\xE1c \u0111\xE1ng tin c\u1EADy su\u1ED1t c\u1EA3 th\u1EADp k\u1EF7.",
        "B\u1EA3n l\u0129nh c\u1EE7a ng\u01B0\u1EDDi ch\u1EC9 huy kh\u1EE7ng ho\u1EA3ng l\xE0 gi\u1EEF cho tr\xE1i tim \u0111\u1EE7 n\xF3ng \u0111\u1EC3 th\u1EA5u c\u1EA3m n\u1ED7i lo c\u1EE7a ng\u01B0\u1EDDi d\xF9ng, v\xE0 gi\u1EEF cho c\xE1i \u0111\u1EA7u \u0111\u1EE7 l\u1EA1nh \u0111\u1EC3 ra quy\u1EBFt \u0111\u1ECBnh ch\xEDnh x\xE1c trong t\u1EEBng ph\xFAt."
      ],
      coreMessage: "B\u1EA3n l\u0129nh tr\u01B0\u1EDBc s\xF3ng gi\xF3, b\u1EA3o v\u1EC7 tr\u1ECDn v\u1EB9n ni\u1EC1m tin th\u01B0\u01A1ng hi\u1EC7u."
    }
  },
  p4_3: {
    subtitleEn: "Automated 1-Click CSAT/NPS/CES Survey & AI Closed-Loop VoC",
    tagline: "Kh\u1EA3o s\xE1t 1-Click 50,000+ l\u01B0\u1EE3t/th\xE1ng \u2013 T\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i 28% \u2013 AI b\xF3c t\xE1ch c\u1EA3m x\xFAc \u2013 X\u1EED l\xFD b\u1EA5t m\xE3n trong 60 ph\xFAt.",
    overview: [
      "\u0110o l\u01B0\u1EDDng tr\u1EA3i nghi\u1EC7m qua CSAT, NPS v\xE0 CES l\xE0 d\u1EF1 \xE1n thi\u1EBFt k\u1EBF l\u1EA1i to\xE0n b\u1ED9 h\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng c\u1EA3m nh\u1EADn kh\xE1ch h\xE0ng \u0111a k\xEAnh, chuy\u1EC3n t\u1EEB c\xE1c b\u1EA3ng kh\u1EA3o s\xE1t d\xE0i d\xF2ng g\xE2y kh\xF3 ch\u1ECBu sang m\xF4 h\xECnh Kh\u1EA3o s\xE1t Si\xEAu ng\u1EAFn 1-Click t\u1EF1 \u0111\u1ED9ng sau giao d\u1ECBch k\u1EBFt h\u1EE3p AI Text Analytics b\xF3c t\xE1ch nguy\xEAn nh\xE2n v\xE0 quy tr\xECnh x\u1EED l\xFD Closed-Loop trong 60 ph\xFAt.",
      "Thay v\xEC thu th\u1EADp \u0111i\u1EC3m s\u1ED1 \u0111\u1EB9p \u0111\u1EC3 b\xE1o c\xE1o cu\u1ED1i th\xE1ng khi m\u1ECDi b\u1EE9c x\xFAc \u0111\xE3 ngu\u1ED9i l\u1EA1nh, h\u1EC7 th\u1ED1ng m\u1EDBi bi\u1EBFn t\u1EEBng c\xFA ch\u1EA1m \u0111\xE1nh gi\xE1 c\u1EE7a kh\xE1ch h\xE0ng th\xE0nh t\xEDn hi\u1EC7u h\xE0nh \u0111\u1ED9ng t\u1EE9c th\u1EDDi: \u0111i\u1EC3m cao \u0111\u1EC3 khen th\u01B0\u1EDFng lan t\u1ECFa nh\xE2n vi\xEAn, \u0111i\u1EC3m th\u1EA5p l\u1EADp t\u1EE9c m\u1EDF ticket g\xE1n cho Qu\u1EA3n l\xFD ca li\xEAn h\u1EC7 gi\u1EA3i t\u1ECFa trong ng\xE0y.",
      "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Ch\u01B0\u01A1ng tr\xECnh \u0110o l\u01B0\u1EDDng Tr\u1EA3i nghi\u1EC7m, tr\u1ECDng t\xE2m l\xE0 t\u1ED1i \u01B0u tr\u1EA3i nghi\u1EC7m \u0111i\u1EC1n kh\u1EA3o s\xE1t ngay tr\xEAn App/Web/SMS/Zalo, n\xE2ng t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i t\u1EEB 5% l\xEAn 28% v\u1EDBi >50,000 l\u01B0\u1EE3t \u0111\xE1nh gi\xE1/th\xE1ng v\xE0 x\u1EED l\xFD d\u1EE9t \u0111i\u1EC3m 90% ph\u1EA3n \xE1nh kh\xF4ng h\xE0i l\xF2ng ngay trong ng\xE0y."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi c\u1EA3i t\u1ED5 ch\u01B0\u01A1ng tr\xECnh \u0111o l\u01B0\u1EDDng CSAT/NPS/CES, doanh nghi\u1EC7p g\u1EB7p ph\u1EA3i 7 h\u1EA1n ch\u1EBF khi\u1EBFn d\u1EEF li\u1EC7u kh\u1EA3o s\xE1t thi\u1EBFu gi\xE1 tr\u1ECB th\u1EF1c ti\u1EC5n:",
      challenges: [
        "B\u1EA3ng c\xE2u h\u1ECFi kh\u1EA3o s\xE1t c\u0169 d\xE0i 10\u201315 c\xE2u b\u1EAFt \u0111i\u1EC1n qua \u0111\u01B0\u1EDDng link r\u1EDDi r\u1EA1c khi\u1EBFn t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng tham gia ch\u1EC9 \u0111\u1EA1t v\u1ECFn v\u1EB9n 5%.",
        "D\u1EEF li\u1EC7u thu v\u1EC1 b\u1ECB thi\xEAn l\u1EC7ch c\u1EF1c \u0111oan (ch\u1EC9 ng\u01B0\u1EDDi qu\xE1 gi\u1EADn m\u1EDBi ch\u1ECBu \u0111i\u1EC1n), kh\xF4ng ph\u1EA3n \xE1nh \u0111\xFAng c\u1EA3m nh\u1EADn c\u1EE7a s\u1ED1 \u0111\xF4ng th\u1EA7m l\u1EB7ng.",
        "Ch\u1EC9 \u0111o l\u01B0\u1EDDng chung chung sau cu\u1ED9c g\u1ECDi t\u1ED5ng \u0111\xE0i m\xE0 thi\u1EBFu ch\u1EC9 s\u1ED1 n\u1ED7 l\u1EF1c (CES) t\u1EA1i c\xE1c \u0111i\u1EC3m ch\u1EA1m t\u1EF1 ph\u1EE5c v\u1EE5 tr\xEAn App v\xE0 ch\u1EC9 s\u1ED1 trung th\xE0nh (NPS) \u0111\u1ECBnh k\u1EF3.",
        "H\xE0ng ngh\xECn d\xF2ng b\xECnh lu\u1EADn g\xF3p \xFD b\u1EB1ng ch\u1EEF (Verbatim Comments) kh\xF4ng c\xF3 ng\u01B0\u1EDDi \u0111\u1ECDc h\u1EBFt v\xEC qu\xE1 t\u1EA3i, b\u1ECF l\u1ECDt nhi\u1EC1u c\u1EA3nh b\xE1o qu\xFD gi\xE1.",
        "Kh\xE1ch h\xE0ng ch\u1EA5m 1 sao b\u1EE9c x\xFAc nh\u01B0ng kh\xF4ng c\xF3 b\u1EA5t k\u1EF3 ai li\xEAn h\u1EC7 h\u1ECFi th\u0103m l\u1EA1i, khi\u1EBFn kh\xE1ch h\xE0ng c\u1EA3m th\u1EA5y kh\u1EA3o s\xE1t ch\u1EC9 l\xE0m cho c\xF3 l\u1EC7.",
        "S\u1ED1 li\u1EC7u CSAT t\u1ED5ng h\u1EE3p th\u1EE7 c\xF4ng ch\u1EADm tr\u1EC5, kh\xF4ng t\xE1ch b\u1EA1ch \u0111\u01B0\u1EE3c l\u1ED7i do quy tr\xECnh/s\u1EA3n ph\u1EA9m v\u1EDBi l\u1ED7i th\xE1i \u0111\u1ED9 c\u1EE7a t\u1EEBng Agent.",
        "T\u1ED3n t\u1EA1i hi\u1EC7n t\u01B0\u1EE3ng m\u1EDDi g\u1ECDi ch\u1EA5m \u0111i\u1EC3m thi\u1EBFu trung th\u1EF1c ho\u1EB7c n\xE9 g\u1EEDi kh\u1EA3o s\xE1t cho nh\u1EEFng ca kh\xF3 l\xE0m m\xE9o m\xF3 d\u1EEF li\u1EC7u."
      ],
      challengeTitles: [
        "Ph\u1EA3n h\u1ED3i qu\xE1 th\u1EA5p 5%",
        "Thi\xEAn l\u1EC7ch m\u1EABu c\u1EF1c \u0111oan",
        "Thi\u1EBFu CES & NPS",
        "B\u1ECF ng\u1ECF b\xECnh lu\u1EADn ch\u1EEF",
        "Ch\u1EA5m th\u1EA5p kh\xF4ng ai g\u1ECDi",
        "L\u1EABn l\u1ED9n nguy\xEAn nh\xE2n",
        "R\u1EE7i ro l\xE0m \u0111\u1EB9p s\u1ED1"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai h\u1EC7 th\u1ED1ng Kh\u1EA3o s\xE1t 1-Click nh\xFAng tr\u1EF1c ti\u1EBFp \u0111a k\xEAnh k\u1EBFt h\u1EE3p AI ph\xE2n t\xEDch b\xECnh lu\u1EADn ti\u1EBFng Vi\u1EC7t v\xE0 c\u01A1 ch\u1EBF Closed-Loop t\u1EF1 \u0111\u1ED9ng g\xE1n Qu\u1EA3n l\xFD x\u1EED l\xFD trong 60 ph\xFAt."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu \u0111\u1ED9 ph\u1EE7 & t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i",
        items: [
          "Thi\u1EBFt k\u1EBF b\u1ED9 kh\u1EA3o s\xE1t 1-Click si\xEAu g\u1ECDn (t\u1ED1i \u0111a 1 c\xE2u ch\u1ECDn \u0111i\u1EC3m + 1 t\xF9y ch\u1ECDn l\xFD do nhanh) nh\xFAng th\u1EB3ng tr\xEAn m\xE0n h\xECnh k\u1EBFt th\xFAc Chat/App/SMS/Zalo.",
          "N\xE2ng t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i kh\u1EA3o s\xE1t (Response Rate) t\u1EEB 5% l\xEAn \u2265 25\u201328%, thu th\u1EADp \u1ED5n \u0111\u1ECBnh >50,000 l\u01B0\u1EE3t \u0111\xE1nh gi\xE1/th\xE1ng.",
          "Ph\u1EE7 \u0111\u1EE7 b\u1ED9 3 ch\u1EC9 s\u1ED1 chu\u1EA9n qu\u1ED1c t\u1EBF t\u1EA1i \u0111\xFAng \u0111i\u1EC3m ch\u1EA1m: CSAT (H\xE0i l\xF2ng t\u1EE9c th\xEC), CES (\u0110\u1ED9 d\u1EC5 thao t\xE1c) v\xE0 NPS (L\xF2ng trung th\xE0nh \u0111\u1ECBnh k\u1EF3)."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu tr\xED tu\u1EC7 d\u1EEF li\u1EC7u AI",
        items: [
          "T\xEDch h\u1EE3p AI Text Analytics t\u1EF1 \u0111\u1ED9ng \u0111\u1ECDc 100% b\xECnh lu\u1EADn t\u1EF1 do ti\u1EBFng Vi\u1EC7t, g\u1EAFn ch\u1EE7 \u0111\u1EC1 v\xE0 ch\u1EA5m s\u1EAFc th\xE1i c\u1EA3m x\xFAc theo th\u1EDDi gian th\u1EF1c.",
          "Ph\xE2n t\xE1ch r\u1EA1ch r\xF2i \u0111i\u1EC3m \u0111\xE1nh gi\xE1 thu\u1ED9c v\u1EC1: Th\xE1i \u0111\u1ED9/K\u1EF9 n\u0103ng Agent vs. Ch\xEDnh s\xE1ch doanh nghi\u1EC7p vs. L\u1ED7i k\u1EF9 thu\u1EADt s\u1EA3n ph\u1EA9m.",
          "Lo\u1EA1i b\u1ECF c\u01A1 ch\u1EBF g\u1EEDi kh\u1EA3o s\xE1t ch\u1ECDn l\u1ECDc b\u1EB1ng lu\u1EADt ph\xE1t t\u1EF1 \u0111\u1ED9ng 100% theo quy t\u1EAFc ng\u1EABu nhi\xEAn c\xF3 ki\u1EC3m so\xE1t."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu h\xE0nh \u0111\u1ED9ng Closed-Loop",
        items: [
          "T\u1EF1 \u0111\u1ED9ng k\xEDch ho\u1EA1t ticket \u01B0u ti\xEAn g\xE1n cho Qu\u1EA3n l\xFD ca khi kh\xE1ch ch\u1EA5m 1\u20132 sao (ho\u1EB7c NPS 0\u20136) \u0111\u1EC3 li\xEAn h\u1EC7 l\u1EA1i trong v\xF2ng 60 ph\xFAt.",
          "X\u1EED l\xFD d\u1EE9t \u0111i\u1EC3m \u2265 90% c\xE1c ph\u1EA3n \xE1nh kh\xF4ng h\xE0i l\xF2ng ngay trong ng\xE0y ph\xE1t sinh.",
          "Chuy\u1EC3n h\xF3a ph\u1EA3n h\u1ED3i t\xEDch c\u1EF1c 5 sao th\xE0nh ngu\u1ED3n \u0111\u1ED9ng l\u1EF1c vinh danh t\u1EE9c th\xEC cho \u0111\u1ED9i ng\u0169 tuy\u1EBFn \u0111\u1EA7u."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ki\u1EBFn tr\xFAc b\u1ED9 3 ch\u1EC9 s\u1ED1 \u0111o l\u01B0\u1EDDng CSAT \u2013 NPS \u2013 CES \u0111\xFAng \u0111i\u1EC3m ch\u1EA1m",
        intro: "\u0110\u1EB7t \u0111\xFAng th\u01B0\u1EDBc \u0111o v\xE0o \u0111\xFAng th\u1EDDi \u0111i\u1EC3m \u0111\u1EC3 n\u1EAFm b\u1EAFt tr\u1ECDn v\u1EB9n tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng m\xE0 kh\xF4ng g\xE2y b\u1ED9i th\u1EF1c kh\u1EA3o s\xE1t.",
        tasks: [
          "Thi\u1EBFt l\u1EADp CSAT (thang 1\u20135 sao) \u0111o s\u1EF1 h\xE0i l\xF2ng t\u1EE9c th\u1EDDi ngay sau khi \u0111\xF3ng phi\xEAn Chat, k\u1EBFt th\xFAc cu\u1ED9c g\u1ECDi Hotline ho\u1EB7c x\u1EED l\xFD xong Ticket.",
          "Thi\u1EBFt l\u1EADp CES (Customer Effort Score - thang 1\u20135) h\u1ECFi \u0111\u1ED9 d\u1EC5 d\xE0ng ngay sau khi kh\xE1ch ho\xE0n th\xE0nh lu\u1ED3ng t\u1EF1 ph\u1EE5c v\u1EE5 tr\xEAn App/Help Center ho\u1EB7c x\xE1c th\u1EF1c t\xE0i kho\u1EA3n.",
          "Thi\u1EBFt l\u1EADp kh\u1EA3o s\xE1t NPS (thang 0\u201310) \u0111o m\u1EE9c \u0111\u1ED9 s\u1EB5n s\xE0ng gi\u1EDBi thi\u1EC7u th\u01B0\u01A1ng hi\u1EC7u \u0111\u1ECBnh k\u1EF3 90 ng\xE0y m\u1ED9t l\u1EA7n tr\xEAn t\u1EADp m\u1EABu \u0111\u1EA1i di\u1EC7n.",
          "Thi\u1EBFt l\u1EADp quy t\u1EAFc Fatigue Guard (ch\u1ED1ng l\xE0m phi\u1EC1n): m\u1ED7i kh\xE1ch h\xE0ng kh\xF4ng nh\u1EADn qu\xE1 1 kh\u1EA3o s\xE1t CSAT trong v\xF2ng 7 ng\xE0y v\xE0 t\u1ED1i \u0111a 1 NPS m\u1ED7i qu\xFD.",
          "Chu\u1EA9n h\xF3a b\u1ED9 th\u1EBB ch\u1ECDn l\xFD do nhanh (Quick Tags) cho \u0111i\u1EC3m th\u1EA5p v\xE0 \u0111i\u1EC3m cao \u0111\u1EC3 kh\xE1ch ch\u1EC9 m\u1EA5t 2 gi\xE2y b\u1EA5m ch\u1ECDn."
        ],
        deliverable: "Khung ki\u1EBFn tr\xFAc \u0110o l\u01B0\u1EDDng 3 Ch\u1EC9 s\u1ED1 CSAT\u2013NPS\u2013CES v\xE0 Quy t\u1EAFc Ch\u1ED1ng l\xE0m phi\u1EC1n Fatigue Guard."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Thi\u1EBFt k\u1EBF tr\u1EA3i nghi\u1EC7m Kh\u1EA3o s\xE1t 1-Click nh\xFAng tr\u1EF1c ti\u1EBFp \u0111a k\xEAnh",
        intro: "X\xF3a b\u1ECF r\xE0o c\u1EA3n m\u1EDF tr\xECnh duy\u1EC7t ngo\xE0i hay \u0111\u0103ng nh\u1EADp l\u1EA1i gi\xFAp t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i t\u0103ng v\u1ECDt g\u1EA5p 5 l\u1EA7n.",
        tasks: [
          "Nh\xFAng th\u1EBB \u0111\xE1nh gi\xE1 t\u01B0\u01A1ng t\xE1c tr\u1EF1c ti\u1EBFp (Inline Rating Widget) ngay trong khung Livechat, tin nh\u1EAFn Zalo OA/In-app Inbox m\xE0 kh\xF4ng c\u1EA7n b\u1EA5m link chuy\u1EC3n trang.",
          "\xC1p d\u1EE5ng IVR Post-call Survey 1 ph\xEDm b\u1EA5m t\u1EF1 \u0111\u1ED9ng chuy\u1EC3n ngay khi Agent g\xE1c m\xE1y (k\u1EBFt h\u1EE3p t\xF9y ch\u1ECDn nh\u1EAFn tin SMS/App n\u1EBFu kh\xE1ch c\xFAp m\xE1y nhanh).",
          "Thi\u1EBFt k\u1EBF th\u1EBB c\xE2u h\u1ECFi NPS si\xEAu t\u1ED1i gi\u1EA3n ngay tr\xEAn giao di\u1EC7n \u1EE9ng d\u1EE5ng ch\xEDnh sau c\xE1c m\u1ED1c giao d\u1ECBch th\xE0nh c\xF4ng.",
          "T\u1ED1i \u01B0u UI n\xFAt b\u1EA5m th\xE2n thi\u1EC7n ng\xF3n tay c\xE1i tr\xEAn di \u0111\u1ED9ng v\u1EDBi bi\u1EC3u t\u01B0\u1EE3ng c\u1EA3m x\xFAc r\xF5 r\xE0ng, th\u1EDDi gian ho\xE0n t\u1EA5t trung b\xECnh d\u01B0\u1EDBi 5 gi\xE2y.",
          "Th\u1EED nghi\u1EC7m A/B th\u1EDDi \u0111i\u1EC3m g\u1EEDi (ngay l\u1EADp t\u1EE9c vs sau 30 ph\xFAt) \u0111\u1EC3 t\u1ED1i \u01B0u t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i th\u1EADt cho t\u1EEBng k\xEAnh."
        ],
        note: "\u0110i\u1EC3m s\u1ED1 \u0111\u1EA7u ti\xEAn \u0111\u01B0\u1EE3c l\u01B0u ngay \u1EDF c\xFA ch\u1EA1m \u0111\u1EA7u (Partial Submit) n\xEAn d\xF9 kh\xE1ch t\u1EAFt ngay sau khi b\u1EA5m sao, h\u1EC7 th\u1ED1ng v\u1EABn ghi nh\u1EADn tr\u1ECDn v\u1EB9n d\u1EEF li\u1EC7u.",
        deliverable: "H\u1EC7 th\u1ED1ng Kh\u1EA3o s\xE1t 1-Click \u0110a k\xEAnh (In-app, Livechat, IVR, Zalo, Email) v\u1EDBi Partial Submit."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "T\xEDch h\u1EE3p AI Text Analytics b\xF3c t\xE1ch b\xECnh lu\u1EADn & nguy\xEAn nh\xE2n g\u1ED1c",
        intro: "\u0110\u1ECDc hi\u1EC3u t\u1EE9c th\xEC h\xE0ng ch\u1EE5c ngh\xECn d\xF2ng t\xE2m s\u1EF1 c\u1EE7a kh\xE1ch h\xE0ng m\u1ED7i th\xE1ng b\u1EB1ng tr\xED tu\u1EC7 nh\xE2n t\u1EA1o.",
        tasks: [
          "Tri\u1EC3n khai b\u1ED9 x\u1EED l\xFD ng\xF4n ng\u1EEF t\u1EF1 nhi\xEAn (NLP/AI Sentiment) ph\xE2n t\xEDch 100% c\xE2u b\xECnh lu\u1EADn ti\u1EBFng Vi\u1EC7t t\u1EF1 do c\u1EE7a kh\xE1ch h\xE0ng.",
          "T\u1EF1 \u0111\u1ED9ng ph\xE2n lo\u1EA1i b\xECnh lu\u1EADn v\xE0o c\xE1c nh\xF3m ch\u1EE7 \u0111\u1EC1: Th\xE1i \u0111\u1ED9 nh\xE2n vi\xEAn, T\u1ED1c \u0111\u1ED9 ch\u1EDD, Ph\xED/Ch\xEDnh s\xE1ch, L\u1ED7i App, Ch\u1EA5t l\u01B0\u1EE3ng gi\u1EA3i quy\u1EBFt.",
          'Ph\xE1t hi\u1EC7n m\xE2u thu\u1EABn ng\u1EEF ngh\u0129a (v\xED d\u1EE5 kh\xE1ch b\u1EA5m nh\u1EA7m 5 sao nh\u01B0ng ch\u1EEF vi\u1EBFt ph\xE0n n\xE0n, ho\u1EB7c ch\u1EA5m 1 sao nh\u01B0ng ghi "t\u01B0 v\u1EA5n t\u1ED1t, l\u1ED7i do app ch\u1EADm").',
          "T\u1EA1o \u0111\xE1m m\xE2y t\u1EEB kh\xF3a (Topic Cloud) v\xE0 bi\u1EC3u \u0111\u1ED3 xu h\u01B0\u1EDBng ph\xE0n n\xE0n t\u0103ng/gi\u1EA3m theo t\u1EEBng ng\xE0y.",
          "T\xE1ch bi\u1EC7t \u0111i\u1EC3m \u0111\xE1nh gi\xE1 c\xF4ng b\u1EB1ng cho Agent (Agent CSAT) v\xE0 \u0111i\u1EC3m \u0111\xE1nh gi\xE1 quy tr\xECnh/h\u1EC7 th\u1ED1ng (Company CSAT)."
        ],
        deliverable: "B\u1ED9 m\xE1y AI Text Analytics Ti\u1EBFng Vi\u1EC7t v\xE0 C\u01A1 ch\u1EBF T\xE1ch \u0111i\u1EC3m Agent CSAT vs Company CSAT."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "V\u1EADn h\xE0nh lu\u1ED3ng x\u1EED l\xFD b\u1EA5t m\xE3n Closed-Loop trong 60 ph\xFAt",
        intro: "Bi\u1EBFn m\u1ED7i l\u01B0\u1EE3t \u0111\xE1nh gi\xE1 kh\xF4ng h\xE0i l\xF2ng th\xE0nh c\u01A1 h\u1ED9i h\xE0n g\u1EAFn m\u1ED1i quan h\u1EC7 ngay trong ng\xE0y.",
        tasks: [
          'C\u1EA5u h\xECnh Webhook th\u1EDDi gian th\u1EF1c t\u1EF1 \u0111\u1ED9ng t\u1EA1o "Detractor Alert Ticket" ngay gi\xE2y th\u1EE9 1 khi ph\xE1t hi\u1EC7n \u0111i\u1EC3m CSAT 1\u20132 sao ho\u1EB7c NPS 0\u20136.',
          "Ph\xE2n b\u1ED5 t\u1EF1 \u0111\u1ED9ng ticket v\u1EC1 \u0111\xFAng Team Leader tr\u1EF1c ca ho\u1EB7c T\u1ED5 Ch\u0103m s\xF3c \u0110\u1EB7c bi\u1EC7t v\u1EDBi \u0111\u1ED3ng h\u1ED3 \u0111\u1EBFm ng\u01B0\u1EE3c SLA 60 ph\xFAt.",
          "Trang b\u1ECB quy tr\xECnh 3 b\u01B0\u1EDBc cho cu\u1ED9c g\u1ECDi Closed-Loop: Xem tr\u01B0\u1EDBc to\xE0n b\u1ED9 l\u1ECBch s\u1EED/ghi \xE2m ca c\u0169 \u2192 G\u1ECDi xin l\u1ED7i v\xE0 l\u1EAFng nghe \u2192 Gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m v\u01B0\u1EDBng m\u1EAFc.",
          "C\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i k\u1EBFt qu\u1EA3 sau khi g\u1ECDi (\u0110\xE3 gi\u1EA3i t\u1ECFa / Ch\u1EDD k\u1EF9 thu\u1EADt / Kh\xE1ch ch\u1EA5p nh\u1EADn) \u0111\u1EC3 \u0111o t\u1EF7 l\u1EC7 chuy\u1EC3n \u0111\u1ED5i t\u1EEB Detractor sang h\xE0i l\xF2ng.",
          "K\xEDch ho\u1EA1t lu\u1ED3ng g\u1EEDi l\u1EA1i l\u1EDDi m\u1EDDi \u0111\xE1nh gi\xE1 nh\u1EB9 nh\xE0ng sau khi v\u1EA5n \u0111\u1EC1 th\u1EF1c s\u1EF1 \u0111\u01B0\u1EE3c kh\u1EAFc ph\u1EE5c ho\xE0n to\xE0n."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng Webhook Detractor Alert v\xE0 Quy tr\xECnh X\u1EED l\xFD Closed-Loop 60 ph\xFAt."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ki\u1EC3m so\xE1t t\xEDnh trung th\u1EF1c d\u1EEF li\u1EC7u & ch\u1ED1ng gian l\u1EADn \u0111i\u1EC3m s\u1ED1",
        intro: "B\u1EA3o \u0111\u1EA3m s\u1ED1 li\u1EC7u kh\u1EA3o s\xE1t ph\u1EA3n \xE1nh s\u1EF1 th\u1EADt 100% \u0111\u1EC3 Ban l\xE3nh \u0111\u1EA1o ra quy\u1EBFt \u0111\u1ECBnh \u0111\xFAng \u0111\u1EAFn.",
        tasks: [
          "Chuy\u1EC3n quy\u1EC1n k\xEDch ho\u1EA1t g\u1EEDi kh\u1EA3o s\xE1t ho\xE0n to\xE0n sang h\u1EC7 th\u1ED1ng t\u1EF1 \u0111\u1ED9ng (System-triggered), nghi\xEAm c\u1EA5m nh\xE2n vi\xEAn t\u1EF1 t\u1EAFt ho\u1EB7c ch\u1ECDn l\u1ECDc ng\u01B0\u1EDDi g\u1EEDi.",
          "C\u1EA3nh b\xE1o b\u1EA5t th\u01B0\u1EDDng n\u1EBFu m\u1ED9t nh\xE2n vi\xEAn c\xF3 t\u1EF7 l\u1EC7 kh\xF4ng g\u1EEDi \u0111\u01B0\u1EE3c kh\u1EA3o s\xE1t ho\u1EB7c t\u1EF7 l\u1EC7 cu\u1ED9c g\u1ECDi ng\u1EAFt tr\u01B0\u1EDBc c\xE2u kh\u1EA3o s\xE1t cao b\u1EA5t th\u01B0\u1EDDng.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra ng\u1EABu nhi\xEAn (QA Audit) c\xE1c ca Agent \u0111\u01B0\u1EE3c ch\u1EA5m 1\u20132 sao do l\u1ED7i th\xE1i \u0111\u1ED9 \u0111\u1EC3 t\xE1ch b\u1EA1ch nguy\xEAn nh\xE2n c\xF4ng b\u1EB1ng.",
          "Nghi\xEAm c\u1EA5m tuy\u1EC7t \u0111\u1ED1i h\xE0nh vi n\u0103n n\u1EC9 kh\xE1ch ch\u1EA5m 5 sao sai s\u1EF1 th\u1EADt ho\u1EB7c \u0111\u1ED5i quy\u1EC1n l\u1EE3i l\u1EA5y \u0111i\u1EC3m s\u1ED1 \u1EA3o.",
          "C\xF4ng khai b\u1ED9 ch\u1EC9 s\u1ED1 \u0111i\u1EC1u ch\u1EC9nh th\u1ED1ng k\xEA (Confidence Interval) theo quy m\xF4 m\u1EABu c\u1EE7a t\u1EEBng nh\xF3m."
        ],
        deliverable: "Quy ch\u1EBF B\u1EA3o v\u1EC7 T\xEDnh trung th\u1EF1c D\u1EEF li\u1EC7u Kh\u1EA3o s\xE1t v\xE0 B\u1ED9 l\u1ECDc Ph\xE1t hi\u1EC7n B\u1EA5t th\u01B0\u1EDDng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "X\xE2y d\u1EF1ng Dashboard VoC Real-time & c\u01A1 ch\u1EBF t\xF4n vinh tuy\u1EBFn \u0111\u1EA7u",
        intro: "\u0110\u01B0a ti\u1EBFng n\xF3i khen \u2013 ch\xEA c\u1EE7a kh\xE1ch h\xE0ng \u0111\u1EBFn \u0111\xFAng n\u01A1i c\u1EA7n c\u1EA3i ti\u1EBFn v\xE0 \u0111\xFAng ng\u01B0\u1EDDi c\u1EA7n \u0111\u01B0\u1EE3c kh\xEDch l\u1EC7.",
        tasks: [
          "Thi\u1EBFt k\u1EBF Executive VoC Dashboard theo d\xF5i CSAT, NPS, CES theo k\xEAnh, theo nh\xF3m, theo \u0111\u1ECBa l\xFD v\xE0 theo phi\xEAn b\u1EA3n s\u1EA3n ph\u1EA9m.",
          'T\u1EA1o lu\u1ED3ng "Customer Kudos Wall" (B\u1EA3ng V\xE0ng L\u1EDDi Khen) \u0111\u1EA9y t\u1EF1 \u0111\u1ED9ng c\xE1c b\xECnh lu\u1EADn 5 sao k\xE8m t\xEAn Agent l\xEAn k\xEAnh n\u1ED9i b\u1ED9 m\u1ED7i ng\xE0y.',
          "T\xEDch h\u1EE3p \u0111i\u1EC3m Agent CSAT c\xF4ng b\u1EB1ng v\xE0o b\u1EA3ng th\xE0nh t\xEDch c\xE1 nh\xE2n v\xE0 x\xE9t th\u01B0\u1EDFng \u0110\u1EA1i s\u1EE9 Tr\u1EA3i nghi\u1EC7m h\xE0ng th\xE1ng.",
          "Xu\u1EA5t b\xE1o c\xE1o t\u1ED5ng h\u1EE3p NPS & CES h\xE0ng th\xE1ng l\xE0m r\xF5 c\xE1c y\u1EBFu t\u1ED1 k\xE9o t\u1EE5t \u0111i\u1EC3m (Top Detractor Drivers) g\u1EEDi c\xE1c kh\u1ED1i li\xEAn quan.",
          "So s\xE1nh xu h\u01B0\u1EDBng \u0111i\u1EC3m s\u1ED1 v\u1EDBi chu\u1EA9n ng\xE0nh (Benchmark) qua t\u1EEBng qu\xFD."
        ],
        deliverable: "VoC Command Dashboard \u0110a chi\u1EC1u v\xE0 K\xEAnh Vinh danh L\u1EDDi khen Kh\xE1ch h\xE0ng H\xE0ng ng\xE0y."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ph\xE2n t\xEDch li\xEAn k\u1EBFt NPS/CSAT v\u1EDBi h\xE0nh vi gi\u1EEF ch\xE2n & doanh thu",
        intro: "Ch\u1EE9ng minh v\u1EDBi Ban Gi\xE1m \u0111\u1ED1c gi\xE1 tr\u1ECB kinh t\u1EBF th\u1EF1c s\u1EF1 \u0111\u1EB1ng sau m\u1ED7i \u0111i\u1EC3m s\u1ED1 h\xE0i l\xF2ng t\u0103ng th\xEAm.",
        tasks: [
          "Th\u1EF1c hi\u1EC7n ph\xE2n t\xEDch Cohort theo d\xF5i t\u1EF7 l\u1EC7 \u1EDF l\u1EA1i v\xE0 gi\xE1 tr\u1ECB giao d\u1ECBch sau 90 ng\xE0y gi\u1EEFa nh\xF3m Promoter (9\u201310 \u0111i\u1EC3m), Passive v\xE0 Detractor.",
          "\u0110o l\u01B0\u1EDDng t\xE1c \u0111\u1ED9ng gi\u1EEF ch\xE2n c\u1EE7a c\xE1c cu\u1ED9c g\u1ECDi Closed-Loop 60 ph\xFAt so v\u1EDBi nh\xF3m b\u1EA5t m\xE3n kh\xF4ng \u0111\u01B0\u1EE3c g\u1ECDi l\u1EA1i.",
          "R\xE0 so\xE1t \u0111\u1ECBnh k\u1EF3 c\xE2u h\u1ECFi, ng\u1EEF \u0111i\u1EC7u l\u1EDDi m\u1EDDi v\xE0 t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i tr\xEAn t\u1EEBng k\xEAnh \u0111\u1EC3 t\u1ED1i \u01B0u li\xEAn t\u1EE5c.",
          "\u0110\u1EC1 xu\u1EA5t c\xE1c s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn quy tr\xECnh/t\xEDnh n\u0103ng tr\u1ECDng \u0111i\u1EC3m d\u1EF1a tr\xEAn ph\xE2n t\xEDch h\u1ED3i quy y\u1EBFu t\u1ED1 \u1EA3nh h\u01B0\u1EDFng m\u1EA1nh nh\u1EA5t t\u1EDBi NPS.",
          "B\xE1o c\xE1o hi\u1EC7u qu\u1EA3 ch\u01B0\u01A1ng tr\xECnh VoC \u0111\u1ECBnh k\u1EF3 qu\xFD tr\xECnh H\u1ED9i \u0111\u1ED3ng \u0110i\u1EC1u h\xE0nh."
        ],
        deliverable: "B\xE1o c\xE1o Ph\xE2n t\xEDch T\xE1c \u0111\u1ED9ng VoC t\u1EDBi Retention & Doanh thu \u0111\u1ECBnh k\u1EF3 Qu\xFD."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n v\u1EADn h\xE0nh theo chu tr\xECnh VoC Loop 4 ch\u1EEF A: Ask (H\u1ECFi tinh g\u1ECDn) \u2013 Analyze (AI ph\xE2n t\xEDch) \u2013 Act (Closed-Loop 60p) \u2013 Advance (C\u1EA3i ti\u1EBFn h\u1EC7 th\u1ED1ng).",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Thi\u1EBFt k\u1EBF B\u1ED9 ch\u1EC9 s\u1ED1", desc: "\u0110\u1EB7t \u0111\xFAng CSAT, CES, NPS t\u1EA1i t\u1EEBng \u0111i\u1EC3m ch\u1EA1m v\xE0 thi\u1EBFt l\u1EADp quy t\u1EAFc ch\u1ED1ng l\xE0m phi\u1EC1n." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Nh\xFAng Kh\u1EA3o s\xE1t 1-Click", desc: "Tri\u1EC3n khai th\u1EBB \u0111\xE1nh gi\xE1 tr\u1EF1c ti\u1EBFp tr\xEAn Chat, App, IVR, Zalo v\u1EDBi Partial Submit." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "T\xEDch h\u1EE3p AI Analytics", desc: "K\u1EBFt n\u1ED1i NLP ph\xE2n lo\u1EA1i b\xECnh lu\u1EADn ti\u1EBFng Vi\u1EC7t v\xE0 t\xE1ch \u0111i\u1EC3m Agent vs Company." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Ch\u1EA1y Closed-Loop 60p", desc: "B\u1EADt Webhook c\u1EA3nh b\xE1o Detractor cho Qu\u1EA3n l\xFD ca x\u1EED l\xFD gi\u1EA3i t\u1ECFa trong ng\xE0y." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Li\xEAn k\u1EBFt Retention", desc: "\u0110o t\xE1c \u0111\u1ED9ng \u0111i\u1EC3m s\u1ED1 t\u1EDBi gi\u1EEF ch\xE2n kh\xE1ch h\xE0ng v\xE0 th\xFAc \u0111\u1EA9y c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng." }
      ],
      outro: 'M\u1ECDi thay \u0111\u1ED5i tr\xEAn b\u1EA3ng kh\u1EA3o s\xE1t \u0111\u1EC1u \xE1p d\u1EE5ng nguy\xEAn t\u1EAFc "Kh\xF4ng l\xE0m t\u0103ng ma s\xE1t ch\u1EC9 \u0111\u1EC3 \u0111i \u0111o ma s\xE1t".'
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 h\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng tr\u1EA3i nghi\u1EC7m \u0111\u01B0\u1EE3c ch\u1EE9ng minh b\u1EB1ng quy m\xF4 m\u1EABu ph\u1EA3n h\u1ED3i, t\u1ED1c \u0111\u1ED9 c\u1EE9u v\xE3n v\xE0 s\u1EF1 trung th\u1EF1c d\u1EEF li\u1EC7u.",
      table: [
        { category: "Quy m\xF4 & T\u1EF7 l\u1EC7 Ph\u1EA3n h\u1ED3i", indicators: "> 50,000 l\u01B0\u1EE3t kh\u1EA3o s\xE1t/th\xE1ng (t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i t\u0103ng v\u1ECDt t\u1EEB 5% l\xEAn 28%)" },
        { category: "X\u1EED l\xFD Ph\u1EA3n \xE1nh Ti\xEAu c\u1EF1c", indicators: "Gi\u1EA3i quy\u1EBFt d\u1EE9t \u0111i\u1EC3m 90% ph\u1EA3n \xE1nh kh\xF4ng h\xE0i l\xF2ng ngay trong ng\xE0y" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\u1EA3n \u1EE9ng Closed-Loop", indicators: "\u2264 60 ph\xFAt Qu\u1EA3n l\xFD li\xEAn h\u1EC7 l\u1EA1i c\xE1c ca Detractor kh\u1EA9n c\u1EA5p" },
        { category: "\u0110\u1ED9 ph\u1EE7 Ph\xE2n t\xEDch AI", indicators: "100% b\xECnh lu\u1EADn t\u1EF1 do \u0111\u01B0\u1EE3c AI b\xF3c t\xE1ch ch\u1EE7 \u0111\u1EC1 v\xE0 c\u1EA3m x\xFAc t\u1EE9c th\xEC" },
        { category: "Th\u1EDDi gian \u0110i\u1EC1n Kh\u1EA3o s\xE1t", indicators: "< 5 gi\xE2y thao t\xE1c nh\u1EDD thi\u1EBFt k\u1EBF 1-Click nh\xFAng tr\u1EF1c ti\u1EBFp \u0111a k\xEAnh" },
        { category: "\u0110\u1ED9 tin c\u1EADy D\u1EEF li\u1EC7u", indicators: "100% k\xEDch ho\u1EA1t t\u1EF1 \u0111\u1ED9ng ch\u1ED1ng gian l\u1EADn, t\xE1ch r\xF5 l\u1ED7i Agent vs H\u1EC7 th\u1ED1ng" },
        { category: "C\u1EA3i thi\u1EC7n Ch\u1EC9 s\u1ED1 C\u1ED1t l\xF5i", indicators: "CSAT duy tr\xEC > 96%, CES \u2265 4.7/5.0 v\xE0 t\u0103ng tr\u01B0\u1EDFng NPS b\u1EC1n v\u1EEFng" }
      ],
      outro: "B\xE1o c\xE1o \u0111o l\u01B0\u1EDDng CSAT/NPS/CES \u0111\u01B0\u1EE3c c\u1EADp nh\u1EADt li\xEAn t\u1EE5c h\xE0ng ng\xE0y tr\xEAn Dashboard \u0111i\u1EC1u h\xE0nh to\xE0n kh\u1ED1i."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Ch\u01B0\u01A1ng tr\xECnh \u0110o l\u01B0\u1EDDng Tr\u1EA3i nghi\u1EC7m thi\u1EBFt k\u1EBF v\xE0 v\u1EADn h\xE0nh to\xE0n di\u1EC7n h\u1EC7 th\u1ED1ng l\u1EAFng nghe kh\xE1ch h\xE0ng, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Thi\u1EBFt k\u1EBF th\u01B0\u1EDBc \u0111o", desc: "X\xE1c l\u1EADp c\u1EA5u tr\xFAc b\u1ED9 3 ch\u1EC9 s\u1ED1 CSAT, NPS, CES v\xE0 quy chu\u1EA9n \u0111\u1EB7t c\xE2u h\u1ECFi kh\xF4ng g\xE2y phi\u1EC1n." },
        { role: "T\u1ED1i \u01B0u UX kh\u1EA3o s\xE1t", desc: "Chuy\u1EC3n \u0111\u1ED5i kh\u1EA3o s\xE1t r\u01B0\u1EDDm r\xE0 sang m\xF4 h\xECnh 1-Click n\xE2ng t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i t\u1EEB 5% l\xEAn 28%." },
        { role: "\u1EE8ng d\u1EE5ng AI b\xF3c t\xE1ch", desc: "Tri\u1EC3n khai NLP ti\u1EBFng Vi\u1EC7t \u0111\u1ECDc 50,000+ ph\u1EA3n h\u1ED3i/th\xE1ng v\xE0 t\xE1ch b\u1EA1ch tr\xE1ch nhi\u1EC7m c\xF4ng b\u1EB1ng." },
        { role: "Ch\u1EC9 huy Closed-Loop", desc: "Thi\u1EBFt l\u1EADp lu\u1ED3ng Webhook 60 ph\xFAt b\u1EA3o \u0111\u1EA3m 90% ca b\u1EA5t m\xE3n \u0111\u01B0\u1EE3c gi\u1EA3i quy\u1EBFt trong ng\xE0y." },
        { role: "B\u1EA3o v\u1EC7 s\u1EF1 th\u1EADt s\u1ED1 li\u1EC7u", desc: "Ng\u0103n ch\u1EB7n gian l\u1EADn \u0111i\u1EC3m s\u1ED1 v\xE0 gi\u1EEF nguy\xEAn t\u1EAFc g\u1EEDi kh\u1EA3o s\xE1t t\u1EF1 \u0111\u1ED9ng ho\xE0n to\xE0n." },
        { role: "T\u1EA1o \u0111\u1ED9ng l\u1EF1c tuy\u1EBFn \u0111\u1EA7u", desc: "\u0110\u01B0a l\u1EDDi khen 5 sao c\u1EE7a kh\xE1ch h\xE0ng th\xE0nh ngu\u1ED3n n\u0103ng l\u01B0\u1EE3ng t\xF4n vinh nh\xE2n vi\xEAn m\u1ED7i ng\xE0y." },
        { role: "Tham m\u01B0u chi\u1EBFn l\u01B0\u1EE3c", desc: "Ch\u1EE9ng minh m\u1ED1i li\xEAn h\u1EC7 gi\u1EEFa NPS/CSAT v\u1EDBi t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n \u0111\u1EC3 \u0111\u1ECBnh h\u01B0\u1EDBng \u0111\u1EA7u t\u01B0." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng 1-Click v\xE0 Closed-Loop bi\u1EBFn ti\u1EBFng n\xF3i kh\xE1ch h\xE0ng th\xE0nh t\xE0i s\u1EA3n \u0111i\u1EC1u h\xE0nh s\u1ED1ng \u0111\u1ED9ng m\u1ED7i gi\u1EDD:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "M\u1ECDi ph\xF2ng ban nh\xECn th\u1EA5y ngay ph\u1EA3n \u1EE9ng th\u1EF1c c\u1EE7a th\u1ECB tr\u01B0\u1EDDng m\u1ED7i ng\xE0y thay v\xEC ch\u1EDD b\xE1o c\xE1o th\xE1ng." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Thu th\u1EADp >50,000 kh\u1EA3o s\xE1t/th\xE1ng v\xE0 d\u1EADp t\u1EAFt 90% s\u1EF1 kh\xF4ng h\xE0i l\xF2ng ngay trong ng\xE0y ph\xE1t sinh." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent \u0111\u01B0\u1EE3c \u0111\xE1nh gi\xE1 c\xF4ng b\u1EB1ng (kh\xF4ng g\xE1nh oan l\u1ED7i h\u1EC7 th\u1ED1ng) v\xE0 \u0111\u01B0\u1EE3c ti\u1EBFp s\u1EE9c b\u1EDFi l\u1EDDi khen th\u1EF1c." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Kh\u1EA3o s\xE1t 1-Click, AI Sentiment v\xE0 Webhook Closed-Loop CRM t\u1EA1o v\xF2ng l\u1EAFng nghe kh\xE9p k\xEDn t\u1EF1 \u0111\u1ED9ng." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "B\u1EA5m 1 ch\u1EA1m trong 5 gi\xE2y l\xE0 c\xF3 ti\u1EBFng n\xF3i tr\u1ECDng l\u01B0\u1EE3ng; b\u1EA5t m\xE3n l\u1EADp t\u1EE9c \u0111\u01B0\u1EE3c l\u1EAFng nghe v\xE0 gi\u1EA3i t\u1ECFa." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "N\xE2ng cao l\xF2ng trung th\xE0nh th\u01B0\u01A1ng hi\u1EC7u, gi\u1EA3m t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF th\u1EA7m l\u1EB7ng v\xE0 b\u1EA3o v\u1EC7 t\u0103ng tr\u01B0\u1EDFng d\xE0i h\u1EA1n." }
      ],
      outro: "Ch\u01B0\u01A1ng tr\xECnh \u0111o l\u01B0\u1EDDng VoC ti\u1EBFp t\u1EE5c l\xE0 h\u1EC7 th\u1ED1ng c\u1EA3m bi\u1EBFn c\u1ED1t l\xF5i c\u1EE7a chi\u1EBFn l\u01B0\u1EE3c l\u1EA5y kh\xE1ch h\xE0ng l\xE0m trung t\xE2m."
    },
    philosophy: {
      paragraphs: [
        "\u0110i\u1EC3m kh\u1EA3o s\xE1t \u0111\u1EB9p m\xE0 t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i ch\u1EC9 5% l\xE0 m\u1ED9t \u1EA3o gi\xE1c nguy hi\u1EC3m; c\xF2n thu th\u1EADp 50,000 l\u1EDDi than phi\u1EC1n m\xE0 kh\xF4ng h\xE0nh \u0111\u1ED9ng l\u1EA1i trong 60 ph\xFAt l\xE0 m\u1ED9t s\u1EF1 l\xE3ng ph\xED v\xF4 t\xE2m.",
        "Kh\u1EA3o s\xE1t kh\xE1ch h\xE0ng ch\u1EC9 c\xF3 gi\xE1 tr\u1ECB khi n\xF3 d\u1EC5 \u0111\u1EBFn m\u1EE9c kh\xE1ch s\u1EB5n l\xF2ng b\u1EA5m ch\u1EC9 b\u1EB1ng m\u1ED9t c\xE1i ch\u1EA1m tay, v\xE0 khi kh\xE1ch h\xE0ng tin r\u1EB1ng ti\u1EBFng n\xF3i c\u1EE7a h\u1ECD d\xF9 khen hay ch\xEA \u0111\u1EC1u th\u1EF1c s\u1EF1 ch\u1EA1m t\u1EDBi ng\u01B0\u1EDDi c\xF3 tr\xE1ch nhi\u1EC7m gi\u1EA3i quy\u1EBFt.",
        "\u0110\u1EEBng bao gi\u1EDD h\u1ECFi kh\xE1ch h\xE0ng c\u1EA3m th\u1EA5y th\u1EBF n\xE0o n\u1EBFu b\u1EA1n ch\u01B0a s\u1EB5n s\xE0ng l\u1EAFng nghe c\xE2u tr\u1EA3 l\u1EDDi th\u1EB3ng th\u1EAFn v\xE0 s\u1EEDa \u0111\u1ED5i ngay t\u1EEB h\xF4m nay."
      ],
      coreMessage: "L\u1EAFng nghe \u0111o l\u01B0\u1EDDng, ph\u1EA3n h\u1ED3i k\u1ECBp th\u1EDDi, gi\u1EEF tr\u1ECDn ni\u1EC1m tin."
    }
  },
  p5_4: {
    subtitleEn: "COPC TQA Quality Governance & Customer-Centric Service Culture",
    tagline: "Chu\u1EA9n qu\u1ED1c t\u1EBF COPC \u2013 Hi\u1EC7u chu\u1EA9n tu\u1EA7n <2.5% \u2013 QA Score >95% \u2013 Coaching \u0111\u1ED3ng h\xE0nh th\u1EA5u c\u1EA3m.",
    overview: [
      'X\xE2y d\u1EF1ng v\u0103n h\xF3a kh\xE1ch h\xE0ng v\xE0 chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng COPC l\xE0 d\u1EF1 \xE1n thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng Qu\u1EA3n tr\u1ECB Ch\u1EA5t l\u01B0\u1EE3ng To\xE0n di\u1EC7n (Total Quality Assurance - TQA) theo chu\u1EA9n m\u1EF1c qu\u1ED1c t\u1EBF COPC cho \u0111\u1ED9i ng\u0169 >300 nh\xE2n s\u1EF1, \u0111\u1ED3ng th\u1EDDi chuy\u1EC3n h\xF3a t\u01B0 duy ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng t\u1EEB "gi\xE1m s\xE1t b\u1EAFt l\u1ED7i" sang "hu\u1EA5n luy\u1EC7n \u0111\u1ED3ng h\xE0nh ph\xE1t tri\u1EC3n" v\xE0 th\u1EA9m th\u1EA5u v\u0103n h\xF3a Customer-Centric v\xE0o t\u1EEBng ca tr\u1EF1c.',
      "\u0110i\u1EC3m c\u1ED1t l\xF5i c\u1EE7a d\u1EF1 \xE1n l\xE0 t\xE1i c\u1EA5u tr\xFAc b\u1ED9 ti\xEAu ch\xED ch\u1EA5m \u0111i\u1EC3m QA ph\xE2n t\xE1ch r\xF5 nh\xF3m L\u1ED7i Nghi\xEAm tr\u1ECDng (Critical Errors \u1EA3nh h\u01B0\u1EDFng t\xE0i ch\xEDnh/b\u1EA3o m\u1EADt/kh\xE1ch h\xE0ng) v\u1EDBi L\u1ED7i K\u1EF9 n\u0103ng (Non-critical), k\u1EBFt h\u1EE3p chu k\u1EF3 Hi\u1EC7u chu\u1EA9n ch\xE9o (Calibration) h\u1EB1ng tu\u1EA7n v\xE0 quy tr\xECnh Coaching 1-1 t\xEDch c\u1EF1c.",
      "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c Qu\u1EA3n tr\u1ECB Ch\u1EA5t l\u01B0\u1EE3ng D\u1ECBch v\u1EE5, tr\u1ECDng t\xE2m l\xE0 \u0111\u01B0a \u0111\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m gi\u1EEFa c\xE1c QA xu\u1ED1ng d\u01B0\u1EDBi 2.5%, n\xE2ng \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng QA Score to\xE0n di\u1EC7n v\u01B0\u1EE3t 95% v\xE0 gi\u1EA3m 30% khi\u1EBFu n\u1EA1i li\xEAn quan \u0111\u1EBFn th\xE1i \u0111\u1ED9 t\u01B0 v\u1EA5n."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi \xE1p d\u1EE5ng chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng TQA theo khung COPC, c\xF4ng t\xE1c \u0111\u1EA3m b\u1EA3o ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 t\u1EA1i nhi\u1EC1u trung t\xE2m l\u1EDBn g\u1EB7p ph\u1EA3i 7 t\u1ED3n t\u1EA1i c\u1ED1 h\u1EEFu:",
      challenges: [
        "M\u1EABu bi\u1EC3u ch\u1EA5m \u0111i\u1EC3m QA thi\u1EBFt k\u1EBF theo c\u1EA3m t\xEDnh n\u1ED9i b\u1ED9, \xF4m \u0111\u1ED3m h\xE0ng ch\u1EE5c ti\xEAu ch\xED h\xECnh th\u1EE9c (nh\u01B0 \u0111\u1ECDc \u0111\u1EE7 c\xE2u ch\xE0o d\xE0i d\xF2ng) nh\u01B0ng b\u1ECF s\xF3t kh\u1EA3 n\u0103ng gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1 cho kh\xE1ch.",
        "\u0110\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m gi\u1EEFa c\xE1c QA v\xE0 gi\u1EEFa In-house v\u1EDBi BPO l\xEAn t\u1EDBi 10\u201315%: c\xF9ng m\u1ED9t cu\u1ED9c g\u1ECDi ng\u01B0\u1EDDi ch\u1EA5m \u0111\u1EADu, ng\u01B0\u1EDDi ch\u1EA5m r\u1EDBt g\xE2y m\u1EA5t ni\u1EC1m tin.",
        'Agent coi b\u1ED9 ph\u1EADn QA nh\u01B0 "c\u1EA3nh s\xE1t \u0111i r\xECnh b\u1EAFt l\u1ED7i tr\u1EEB l\u01B0\u01A1ng", d\u1EABn \u0111\u1EBFn t\xE2m l\xFD \u0111\u1ED1i ph\xF3, gi\u1EA5u l\u1ED7i v\xE0 c\u0103ng th\u1EB3ng khi nghe g\u1ECDi.',
        "C\xE1c bu\u1ED5i ph\u1EA3n h\u1ED3i sau ch\u1EA5m \u0111i\u1EC3m ch\u1EC9 g\u1EEDi file Excel li\u1EC7t k\xEA l\u1ED7i kh\xF4 khan, kh\xF4ng h\u01B0\u1EDBng d\u1EABn Agent c\xE1ch n\xF3i ho\u1EB7c c\xE1ch x\u1EED l\xFD hay h\u01A1n.",
        "Ch\u01B0a ph\xE2n bi\u1EC7t m\u1EE9c \u0111\u1ED9 h\u1EADu qu\u1EA3 gi\u1EEFa l\u1ED7i nh\u1ECF (qu\xEAn h\u1ECFi th\xEAm nhu c\u1EA7u) v\u1EDBi l\u1ED7i nghi\xEAm tr\u1ECDng (l\u1ED9 th\xF4ng tin b\u1EA3o m\u1EADt, t\u01B0 v\u1EA5n sai ch\xEDnh s\xE1ch ti\u1EC1n b\u1EA1c).",
        'V\u0103n h\xF3a "Kh\xE1ch h\xE0ng l\xE0 trung t\xE2m" m\u1EDBi d\u1EEBng \u1EDF kh\u1EA9u hi\u1EC7u treo t\u01B0\u1EDDng, ch\u01B0a \u0111i v\xE0o h\xE0nh vi giao ti\u1EBFp th\u1EF1c t\u1EBF t\u1EA1i nh\u1EEFng t\xECnh hu\u1ED1ng kh\xF3.',
        "D\u1EEF li\u1EC7u l\u1ED7i QA kh\xF4ng \u0111\u01B0\u1EE3c t\u1ED5ng h\u1EE3p th\xE0nh b\u1EA3n \u0111\u1ED3 l\u1ED7 h\u1ED5ng n\u0103ng l\u1EF1c \u0111\u1EC3 ph\xF2ng \u0110\xE0o t\u1EA1o \u0111i\u1EC1u ch\u1EC9nh gi\xE1o tr\xECnh k\u1ECBp th\u1EDDi."
      ],
      challengeTitles: [
        "Ti\xEAu ch\xED n\u1EB7ng h\xECnh th\u1EE9c",
        "Ch\u1EA5m \u0111i\u1EC3m v\xEAnh 15%",
        "T\xE2m l\xFD s\u1EE3 QA b\u1EAFt l\u1ED7i",
        "Ph\u1EA3n h\u1ED3i thi\u1EBFu coaching",
        "C\xE0o b\u1EB1ng m\u1EE9c \u0111\u1ED9 l\u1ED7i",
        "V\u0103n h\xF3a c\xF2n kh\u1EA9u hi\u1EC7u",
        "T\xE1ch r\u1EDDi QA \u2013 \u0110\xE0o t\u1EA1o"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai khung TQA chu\u1EA9n qu\u1ED1c t\u1EBF COPC k\u1EBFt h\u1EE3p chu k\u1EF3 Calibration h\u1EB1ng tu\u1EA7n, quy tr\xECnh Coaching \u0111\u1ED3ng h\xE0nh v\xE0 h\u1EC7 gi\xE1 tr\u1ECB v\u0103n h\xF3a ph\u1EE5ng s\u1EF1."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu chu\u1EA9n h\xF3a TQA COPC",
        items: [
          "Chu\u1EA9n h\xF3a 100% b\u1ED9 m\u1EABu bi\u1EC3u ch\u1EA5m \u0111i\u1EC3m Call/Chat/Email/Ticket theo ph\u01B0\u01A1ng ph\xE1p lu\u1EADn chu\u1EA9n qu\u1ED1c t\u1EBF COPC.",
          "Ph\xE2n t\xE1ch r\u1EA1ch r\xF2i 3 nh\xF3m l\u1ED7i: L\u1ED7i Nghi\xEAm tr\u1ECDng v\u1EDBi Kh\xE1ch h\xE0ng (CE-Cust), L\u1ED7i Nghi\xEAm tr\u1ECDng v\u1EDBi Doanh nghi\u1EC7p (CE-Biz) v\xE0 L\u1ED7i Tu\xE2n th\u1EE7/K\u1EF9 n\u0103ng.",
          "N\xE2ng \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng QA Score to\xE0n di\u1EC7n cho \u0111\u1ED9i ng\u0169 >300 nh\xE2n s\u1EF1 \u0111\u1EA1t > 95%."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu \u0111\u1ED3ng nh\u1EA5t Calibration",
        items: [
          "V\u1EADn h\xE0nh nghi th\u1EE9c Hi\u1EC7u chu\u1EA9n ch\xE9o (Calibration) \u0111\u1ECBnh k\u1EF3 h\xE0ng tu\u1EA7n gi\u1EEFa QA, Team Lead v\xE0 \u0111\u1ED1i t\xE1c BPO.",
          "K\xE9o gi\u1EA3m \u0111\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m ch\xE9o (Scoring Variance) xu\u1ED1ng m\u1EE9c chu\u1EA9n qu\u1ED1c t\u1EBF < 2.5%.",
          "X\xE2y d\u1EF1ng B\u1ED9 Quy chu\u1EA9n Di\u1EC5n gi\u1EA3i Chi ti\u1EBFt (QA Scoring Guidelines) k\xE8m kho ca m\u1EABu minh h\u1ECDa chu\u1EA9n cho t\u1EEBng ti\xEAu ch\xED."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu v\u0103n h\xF3a & Coaching",
        items: [
          "Chuy\u1EC3n \u0111\u1ED5i 100% quy tr\xECnh ph\u1EA3n h\u1ED3i QA sang m\xF4 h\xECnh Coaching 1-1 \u0111\u1ED3ng h\xE0nh ph\xE1t tri\u1EC3n theo c\xF4ng th\u1EE9c GROW.",
          "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 khi\u1EBFu n\u1EA1i li\xEAn quan \u0111\u1EBFn th\xE1i \u0111\u1ED9, ng\xF4n t\u1EEB ho\u1EB7c s\u1EF1 thi\u1EBFu th\u1EA5u c\u1EA3m c\u1EE7a t\u01B0 v\u1EA5n vi\xEAn.",
          'Th\u1EA9m th\u1EA5u v\u0103n h\xF3a "Customer-Centric" v\xE0o c\xE1c nghi th\u1EE9c t\xF4n vinh, thi \u0111ua v\xE0 ra quy\u1EBFt \u0111\u1ECBnh h\u1EB1ng ng\xE0y tr\xEAn s\xE0n v\u1EADn h\xE0nh.'
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt k\u1EBF khung ti\xEAu ch\xED TQA chu\u1EA9n COPC (Critical vs Non-Critical)",
        intro: "\u0110o \u0111\xFAng nh\u1EEFng g\xEC th\u1EF1c s\u1EF1 t\u1EA1o n\xEAn tr\u1EA3i nghi\u1EC7m t\u1ED1t cho kh\xE1ch h\xE0ng v\xE0 an to\xE0n cho doanh nghi\u1EC7p.",
        tasks: [
          "R\xE0 so\xE1t to\xE0n b\u1ED9 b\u1EA3ng ch\u1EA5m \u0111i\u1EC3m c\u0169, lo\u1EA1i b\u1ECF c\xE1c ti\xEAu ch\xED c\u1EE9ng nh\u1EAFc m\xE1y m\xF3c v\xE0 thay b\u1EB1ng ti\xEAu ch\xED \u0111o ch\u1EA5t l\u01B0\u1EE3ng gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1 & s\u1EF1 th\u1EA5u c\u1EA3m.",
          "Thi\u1EBFt k\u1EBF ma tr\u1EADn TQA COPC g\u1ED3m 2 l\u1EDBp: Nh\xF3m Tr\u1ECDng y\u1EBFu/Zero-Defect (x\xE1c minh b\u1EA3o m\u1EADt, gi\u1EA3i \u0111\xE1p \u0111\xFAng ch\xEDnh s\xE1ch, th\xE1i \u0111\u1ED9 t\xF4n tr\u1ECDng, ghi nh\u1EADn \u0111\xFAng k\u1EBFt qu\u1EA3) v\xE0 Nh\xF3m K\u1EF9 n\u0103ng Giao ti\u1EBFp (l\u1EAFng nghe, c\u1EA5u tr\xFAc tho\u1EA1i, ch\u1EE7 \u0111\u1ED9ng h\u01B0\u1EDBng d\u1EABn th\xEAm).",
          "\xC1p d\u1EE5ng quy t\u1EAFc Auto-Fail khoa h\u1ECDc ch\u1EC9 cho c\xE1c l\u1ED7i g\xE2y h\u1EA1i tr\u1EF1c ti\u1EBFp t\u1EDBi kh\xE1ch h\xE0ng ho\u1EB7c r\u1EE7i ro ph\xE1p l\xFD \u2013 t\xE0i ch\xEDnh doanh nghi\u1EC7p.",
          "T\xF9y ch\u1EC9nh tr\u1ECDng s\u1ED1 h\u1EE3p l\xFD cho t\u1EEBng k\xEAnh \u0111\u1EB7c th\xF9: Hotline (gi\u1ECDng \u0111i\u1EC7u & t\u1ED1c \u0111\u1ED9), Chat (ng\xF4n ng\u1EEF r\xF5 r\xE0ng & \u0111a nhi\u1EC7m), Email (b\u1ED1 c\u1EE5c & v\u0103n phong).",
          "So\u1EA1n th\u1EA3o S\u1ED5 tay H\u01B0\u1EDBng d\u1EABn Ch\u1EA5m \u0111i\u1EC3m Chi ti\u1EBFt (Evaluation Playbook) \u0111\u1ECBnh ngh\u0129a r\xF5 th\u1EBF n\xE0o l\xE0 \u0110\u1EA1t / C\u1EA7n c\u1EA3i thi\u1EC7n / Kh\xF4ng \u0111\u1EA1t cho t\u1EEBng m\u1EE5c."
        ],
        deliverable: "B\u1ED9 Ti\xEAu ch\xED TQA Chu\u1EA9n COPC \u0110a k\xEAnh v\xE0 S\u1ED5 tay H\u01B0\u1EDBng d\u1EABn Ch\u1EA5m \u0111i\u1EC3m Chi ti\u1EBFt."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "T\u1ED5 ch\u1EE9c chi\u1EBFn l\u01B0\u1EE3c l\u1EA5y m\u1EABu ki\u1EC3m tra theo r\u1EE7i ro (Risk-Based Sampling)",
        intro: "Kh\xF4ng ch\u1EC9 b\u1ED1c ng\u1EABu nhi\xEAn \u0111\u1EA1i tr\xE0 m\xE0 t\u1EADp trung ngu\u1ED3n l\u1EF1c QA v\xE0o \u0111\xFAng n\u01A1i d\u1EC5 ph\xE1t sinh l\u1ED7i nh\u1EA5t.",
        tasks: [
          "\xC1p d\u1EE5ng ph\xE2n t\u1EA7ng m\u1EABu ki\u1EC3m tra: Nh\xE2n s\u1EF1 m\u1EDBi (Nesting) ch\u1EA5m 100% m\u1EABu \u0111\u1EA7u, Nh\xE2n s\u1EF1 trung b\xECnh ch\u1EA5m 4\u20136 ca/th\xE1ng, Nh\xE2n s\u1EF1 xu\u1EA5t s\u1EAFc (Top QA) ki\u1EC3m tra tinh g\u1ECDn.",
          "\u01AFu ti\xEAn b\u1ED1c m\u1EABu c\xF3 m\u1EE5c ti\xEAu (Targeted Sampling) v\xE0o c\xE1c ca c\xF3 th\u1EDDi l\u01B0\u1EE3ng b\u1EA5t th\u01B0\u1EDDng, ca chuy\u1EC3n c\u1EA5p nhi\u1EC1u l\u1EA7n, ca \u0111i\u1EC3m CSAT th\u1EA5p ho\u1EB7c s\u1EA3n ph\u1EA9m m\u1EDBi ra m\u1EAFt.",
          "T\xEDch h\u1EE3p ph\u1EA7n m\u1EC1m qu\u1EA3n l\xFD QA gi\xFAp giao m\u1EABu ng\u1EABu nhi\xEAn kh\xF4ng thi\xEAn v\u1ECB, ch\u1EA5m \u0111i\u1EC3m tr\u1EF1c ti\u1EBFp tr\xEAn b\u1EA3n ghi \xE2m/l\u1ECBch s\u1EED chat v\xE0 th\xF4ng b\xE1o k\u1EBFt qu\u1EA3 t\u1EE9c th\xEC.",
          "Thi\u1EBFt l\u1EADp t\xEDnh n\u0103ng QA Dispute minh b\u1EA1ch cho ph\xE9p Agent v\xE0 Team Lead g\u1EEDi ph\u1EA3n bi\u1EC7n k\xE8m l\xFD do trong 48 gi\u1EDD n\u1EBFu th\u1EA5y \u0111i\u1EC3m ch\u01B0a th\u1ECFa \u0111\xE1ng.",
          "Theo d\xF5i t\u1EF7 l\u1EC7 ho\xE0n th\xE0nh k\u1EBF ho\u1EA1ch l\u1EA5y m\u1EABu theo tu\u1EA7n cho to\xE0n b\u1ED9 >300 nh\xE2n s\u1EF1."
        ],
        deliverable: "Quy tr\xECnh L\u1EA5y m\u1EABu Ki\u1EC3m tra theo R\u1EE7i ro v\xE0 H\u1EC7 th\u1ED1ng Ch\u1EA5m \u0111i\u1EC3m QA T\u1EADp trung."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "V\u1EADn h\xE0nh nghi th\u1EE9c Calibration Tu\u1EA7n gi\u1EEF \u0111\u1ED9 l\u1EC7ch <2.5%",
        intro: "B\u1EA3o \u0111\u1EA3m s\u1EF1 c\xF4ng b\u1EB1ng tuy\u1EC7t \u0111\u1ED1i: m\u1ECDi gi\xE1m s\xE1t vi\xEAn \u0111\u1EC1u ch\u1EA5m theo c\xF9ng m\u1ED9t chu\u1EA9n m\u1EF1c th\u1ED1ng nh\u1EA5t.",
        tasks: [
          "T\u1ED5 ch\u1EE9c phi\xEAn Calibration \u0111\u1ECBnh k\u1EF3 h\xE0ng tu\u1EA7n g\u1ED3m \u0111\u1EA1i di\u1EC7n QA n\u1ED9i b\u1ED9, QA BPO, Trainer v\xE0 c\xE1c Team Leader.",
          "Ch\u1ECDn 3\u20135 ca th\u1EF1c t\u1EBF \u0111a d\u1EA1ng t\xECnh hu\u1ED1ng (trong \u0111\xF3 c\xF3 nh\u1EEFng ca ranh gi\u1EDBi kh\xF3 ph\xE2n \u0111\u1ECBnh \u0110\u1EA1t/Kh\xF4ng \u0111\u1EA1t) \u0111\u1EC3 c\u1EA3 nh\xF3m ch\u1EA5m \u0111\u1ED9c l\u1EADp tr\u01B0\u1EDBc bu\u1ED5i h\u1ECDp.",
          "So s\xE1nh b\u1EA3ng k\u1EBFt qu\u1EA3 ch\xE9o (Calibration Matrix), th\u1EA3o lu\u1EADn tr\u1EF1c ti\u1EBFp t\u1EEBng \u0111i\u1EC3m ch\xEAnh l\u1EC7ch v\xE0 ch\u1ED1t l\u1EA1i c\xE1ch hi\u1EC3u chu\u1EA9n nh\u1EA5t.",
          "C\u1EADp nh\u1EADt ngay c\xE1c t\xECnh hu\u1ED1ng bi\xEAn v\xE0o Ph\u1EE5 l\u1EE5c S\u1ED5 tay QA Guidelines v\xE0 th\xF4ng b\xE1o t\u1EDBi to\xE0n b\u1ED9 nh\xE2n s\u1EF1.",
          "\u0110\u1ECBnh k\u1EF3 th\u1EF1c hi\u1EC7n ki\u1EC3m tra m\xF9 (Gage R&R Audit) \u0111o \u0111\u1ED9 nh\u1EA5t qu\xE1n n\u1ED9i b\u1ED9 c\u1EE7a \u0111\u1ED9i ng\u0169 QA, duy tr\xEC Variance < 2.5%."
        ],
        note: "M\u1ECDi Team Leader \u0111\u1EC1u ph\u1EA3i v\u01B0\u1EE3t qua b\xE0i ki\u1EC3m tra Calibration \u0111\u1ECBnh k\u1EF3 m\u1EDBi \u0111\u01B0\u1EE3c gi\u1EEF quy\u1EC1n ch\u1EA5m \u0111i\u1EC3m nh\xE2n vi\xEAn m\xECnh.",
        deliverable: "Nghi th\u1EE9c Calibration Tu\u1EA7n chu\u1EA9n COPC v\xE0 B\xE1o c\xE1o Gage R&R \u0110\u1ED9 l\u1EC7ch < 2.5%."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Chuy\u1EC3n \u0111\u1ED5i quy tr\xECnh ph\u1EA3n h\u1ED3i sang Coaching \u0111\u1ED3ng h\xE0nh (GROW)",
        intro: "Bi\u1EBFn m\u1ED7i l\u1ED7i sai ph\xE1t hi\u1EC7n qua QA th\xE0nh m\u1ED9t bu\u1ED5i k\xE8m c\u1EB7p truy\u1EC1n c\u1EA3m h\u1EE9ng thay v\xEC ph\xEA b\xECnh h\xE0nh ch\xEDnh.",
        tasks: [
          "\u0110\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 QA v\xE0 Team Leader k\u1EF9 n\u0103ng Coaching theo m\xF4 h\xECnh GROW (Goal \u2013 Reality \u2013 Options \u2013 Will) v\xE0 ph\u1EA3n h\u1ED3i b\u1EB1ng ph\u01B0\u01A1ng ph\xE1p SBI (Situation \u2013 Behavior \u2013 Impact).",
          "Quy \u0111\u1ECBnh m\u1ECDi phi\u1EBFu QA c\xF3 l\u1ED7i \u0111\u1EC1u ph\u1EA3i k\xE8m theo nh\u1EADn x\xE9t kh\xEDch l\u1EC7 \u0111i\u1EC3m t\u1ED1t tr\u01B0\u1EDBc khi g\xF3p \xFD \u0111i\u1EC3m c\u1EA7n s\u1EEDa c\xF9ng m\u1EABu c\xE2u g\u1EE3i \xFD thay th\u1EBF c\u1EE5 th\u1EC3.",
          "T\u1ED5 ch\u1EE9c bu\u1ED5i Coaching 1-1 d\xE0i 15 ph\xFAt h\xE0ng tu\u1EA7n cho c\xE1c nh\xE2n s\u1EF1 c\xF3 l\u1ED7i l\u1EB7p l\u1EA1i: c\xF9ng nghe l\u1EA1i \u0111o\u1EA1n ghi \xE2m \u0111\u1EC3 t\u1EF1 nh\xE2n vi\xEAn nh\u1EADn ra v\u1EA5n \u0111\u1EC1.",
          "Li\xEAn k\u1EBFt k\u1EBFt qu\u1EA3 l\u1ED7i QA tr\u1EF1c ti\u1EBFp v\u1EDBi c\xE1c b\xE0i h\u1ECDc \xF4n t\u1EADp ng\u1EAFn tr\xEAn h\u1EC7 th\u1ED1ng CS Academy LMS.",
          "\u0110\xE1nh gi\xE1 hi\u1EC7u qu\u1EA3 c\u1EE7a t\u1EEBng QA v\xE0 Team Lead d\u1EF1a tr\xEAn m\u1EE9c \u0111\u1ED9 ti\u1EBFn b\u1ED9 sau 30 ng\xE0y c\u1EE7a nh\xE2n vi\xEAn m\xECnh ph\u1EE5 tr\xE1ch."
        ],
        deliverable: "B\u1ED9 C\xF4ng c\u1EE5 Coaching 1-1 GROW/SBI v\xE0 Quy tr\xECnh Ph\u1EA3n h\u1ED3i T\xEDch c\u1EF1c sau Ch\u1EA5m \u0111i\u1EC3m."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ki\u1EBFn t\u1EA1o nghi th\u1EE9c & phong tr\xE0o V\u0103n h\xF3a Kh\xE1ch h\xE0ng l\xE0 Trung t\xE2m",
        intro: "\u0110\u01B0a tinh th\u1EA7n ph\u1EE5ng s\u1EF1 v\xE0o h\u01A1i th\u1EDF l\xE0m vi\u1EC7c h\xE0ng ng\xE0y c\u1EE7a h\u01A1n 300 con ng\u01B0\u1EDDi tr\xEAn s\xE0n v\u1EADn h\xE0nh.",
        tasks: [
          "X\xE2y d\u1EF1ng 5 Nguy\xEAn t\u1EAFc V\xE0ng Ph\u1EE5c v\u1EE5 Kh\xE1ch h\xE0ng ng\u1EAFn g\u1ECDn, d\u1EC5 nh\u1EDB g\u1EAFn t\u1EA1i t\u1EEBng b\xE0n l\xE0m vi\u1EC7c v\xE0 m\xE0n h\xECnh ch\u1EDD.",
          'T\u1ED5 ch\u1EE9c bu\u1ED5i "Golden Voice / Golden Chat" m\u1ED7i s\xE1ng \u0111\u1EA7u tu\u1EA7n nghe l\u1EA1i 1 ca x\u1EED l\xFD ch\u1EA1m \u0111\u1EBFn tr\xE1i tim kh\xE1ch h\xE0ng \u0111\u1EC3 c\u1EA3 s\xE0n h\u1ECDc h\u1ECFi.',
          'Tri\u1EC3n khai gi\u1EA3i th\u01B0\u1EDFng "\u0110\u1EA1i s\u1EE9 T\u1EADn t\xE2m" (Customer Hero) h\xE0ng th\xE1ng vinh danh nh\u1EEFng c\xE1 nh\xE2n v\u01B0\u1EE3t chu\u1EA9n m\u1EF1c gi\xFAp \u0111\u1EE1 kh\xE1ch h\xE0ng.',
          "\u0110\u01B0a ti\xEAu ch\xED Th\u1EA5u c\u1EA3m & B\u1EA3o v\u1EC7 quy\u1EC1n l\u1EE3i kh\xE1ch h\xE0ng v\xE0o c\xE2u chuy\u1EC7n v\u0103n h\xF3a trong ch\u01B0\u01A1ng tr\xECnh \u0111\xE0o t\u1EA1o h\u1ED9i nh\u1EADp ng\xE0y \u0111\u1EA7u ti\xEAn.",
          "Khuy\u1EBFn kh\xEDch nh\xE2n vi\xEAn chia s\u1EBB t\xECnh hu\u1ED1ng kh\xE1ch h\xE0ng c\u1EA3m \u01A1n ho\u1EB7c nh\u1EEFng b\xE0i h\u1ECDc t\u1EF1 r\xFAt ra sau c\xE1c ca kh\xF3."
        ],
        deliverable: "B\u1ED9 5 Nguy\xEAn t\u1EAFc V\xE0ng Ph\u1EE5ng s\u1EF1 v\xE0 Ch\u01B0\u01A1ng tr\xECnh Vinh danh \u0110\u1EA1i s\u1EE9 T\u1EADn t\xE2m."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "X\xE2y d\u1EF1ng Dashboard Ph\xE2n t\xEDch Nguy\xEAn nh\xE2n G\u1ED1c (Error Pareto)",
        intro: "Nh\xECn xuy\xEAn qua con s\u1ED1 QA t\u1ED5ng h\u1EE3p \u0111\u1EC3 bi\u1EBFt ch\xEDnh x\xE1c quy tr\xECnh hay k\u1EF9 n\u0103ng n\xE0o \u0111ang l\xE0m nh\xE2n vi\xEAn hay m\u1EAFc l\u1ED7i nh\u1EA5t.",
        tasks: [
          "X\xE2y d\u1EF1ng QA Analytics Dashboard ph\xE2n t\xEDch bi\u1EC3u \u0111\u1ED3 Pareto Top 5 l\u1ED7i ph\u1ED5 bi\u1EBFn nh\u1EA5t theo t\u1EEBng nh\xF3m, t\u1EEBng ca v\xE0 t\u1EEBng khu v\u1EF1c.",
          "Ph\xE2n t\xEDch nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5 (5 Whys): n\u1EBFu c\xF9ng m\u1ED9t l\u1ED7i x\u1EA3y ra \u1EDF >30% nh\xE2n vi\xEAn th\xEC l\u1ED7i n\u1EB1m \u1EDF SOP kh\xF3 hi\u1EC3u ho\u1EB7c c\xF4ng c\u1EE5 CRM ch\u1EE9 kh\xF4ng \u0111\u1ED5 t\u1EA1i Agent.",
          "T\u1ED5 ch\u1EE9c h\u1ECDp ph\u1ED1i h\u1EE3p \u0111\u1ECBnh k\u1EF3 gi\u1EEFa QA \u2013 \u0110\xE0o t\u1EA1o \u2013 Qu\u1EA3n l\xFD Quy tr\xECnh (Quality Triangle) \u0111\u1EC3 s\u1EEDa ngay SOP ho\u1EB7c b\xE0i gi\u1EA3ng g\xE2y l\u1ED7i t\u1EADp th\u1EC3.",
          "Theo d\xF5i t\u01B0\u01A1ng quan gi\u1EEFa \u0111i\u1EC3m QA n\u1ED9i b\u1ED9 v\xE0 \u0111i\u1EC3m CSAT kh\xE1ch h\xE0ng ch\u1EA5m (Correlation Check): n\u1EBFu QA cao m\xE0 CSAT th\u1EA5p ch\u1EE9ng t\u1ECF b\u1ED9 ti\xEAu ch\xED QA c\u1EA7n ch\u1EC9nh l\u1EA1i.",
          "C\u1EA3nh b\xE1o s\u1EDBm nh\u1EEFng nh\xF3m ch\u1EC9 s\u1ED1 c\xF3 xu h\u01B0\u1EDBng \u0111i xu\u1ED1ng 2 tu\u1EA7n li\xEAn ti\u1EBFp."
        ],
        deliverable: "QA Root-Cause Dashboard v\xE0 Nghi th\u1EE9c Tam gi\xE1c Ch\u1EA5t l\u01B0\u1EE3ng (QA \u2013 Training \u2013 SOP)."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Ki\u1EC3m to\xE1n \u0111\u1ED9c l\u1EADp & duy tr\xEC ch\u1EE9ng nh\u1EADn ch\u1EA5t l\u01B0\u1EE3ng b\u1EC1n v\u1EEFng",
        intro: "Gi\u1EEF chu\u1EA9n m\u1EF1c COPC kh\xF4ng b\u1ECB phai nh\u1EA1t theo th\u1EDDi gian khi quy m\xF4 nh\xE2n s\u1EF1 ti\u1EBFp t\u1EE5c m\u1EDF r\u1ED9ng.",
        tasks: [
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m tra b\xED m\u1EADt (Mystery Shopping) \u0111a k\xEAnh h\xE0ng th\xE1ng \u0111\u1EC3 \u0111\xE1nh gi\xE1 tr\u1EA3i nghi\u1EC7m th\u1EF1c t\u1EBF ho\xE0n to\xE0n kh\xE1ch quan.",
          "T\u1ED5 ch\u1EE9c r\xE0 so\xE1t \u0111\u1ECBnh k\u1EF3 6 th\xE1ng m\u1ED9t l\u1EA7n to\xE0n b\u1ED9 b\u1EA3ng ti\xEAu ch\xED TQA \u0111\u1EC3 th\xEDch nghi v\u1EDBi c\xF4ng c\u1EE5 m\u1EDBi (nh\u01B0 AI Copilot) v\xE0 k\u1EF3 v\u1ECDng m\u1EDBi c\u1EE7a kh\xE1ch h\xE0ng.",
          "\u0110\xE0o t\u1EA1o n\xE2ng c\u1EA5p li\xEAn t\u1EE5c n\u0103ng l\u1EF1c ph\xE2n t\xEDch d\u1EEF li\u1EC7u v\xE0 th\u1EA5u c\u1EA3m t\xE2m l\xFD cho \u0111\u1ED9i ng\u0169 QA Analyst.",
          "B\xE1o c\xE1o s\u1EE9c kh\u1ECFe ch\u1EA5t l\u01B0\u1EE3ng to\xE0n di\u1EC7n (TQA Executive Report) tr\xECnh Ban Gi\xE1m \u0111\u1ED1c v\xE0o cu\u1ED1i m\u1ED7i qu\xFD.",
          "Chu\u1EA9n b\u1ECB s\u1EB5n s\xE0ng to\xE0n b\u1ED9 h\u1ED3 s\u01A1 quy tr\xECnh, d\u1EEF li\u1EC7u calibration v\xE0 KPI \u0111\u1EC3 \u0111\xE1p \u1EE9ng c\xE1c k\u1EF3 \u0111\xE1nh gi\xE1 \u0111\u1ED1i t\xE1c ho\u1EB7c ch\u1EE9ng nh\u1EADn qu\u1ED1c t\u1EBF."
        ],
        deliverable: "B\xE1o c\xE1o Ki\u1EC3m to\xE1n Mystery Shopping \u0110\u1ECBnh k\u1EF3 v\xE0 H\u1ED3 s\u01A1 \u0110\u1EA1t chu\u1EA9n COPC TQA."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng ti\xEAu chu\u1EA9n COPC Customer Experience Standard k\u1EBFt h\u1EE3p chu k\u1EF3 c\u1EA3i ti\u1EBFn ch\u1EA5t l\u01B0\u1EE3ng PDCA v\xE0 Tam gi\xE1c Ch\u1EA5t l\u01B0\u1EE3ng (QA \u2013 Training \u2013 Operations).",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Chu\u1EA9n h\xF3a B\u1EA3ng TQA", desc: "T\xE1ch L\u1ED7i Nghi\xEAm tr\u1ECDng (Critical) v\xE0 K\u1EF9 n\u0103ng theo chu\u1EA9n COPC, so\u1EA1n Playbook." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Risk-Based Sampling", desc: "Tri\u1EC3n khai ph\u1EA7n m\u1EC1m QA, ph\xE2n t\u1EA7ng l\u1EA5y m\u1EABu r\u1EE7i ro v\xE0 c\u1ED5ng ph\u1EA3n bi\u1EC7n minh b\u1EA1ch." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Calibration <2.5%", desc: "V\u1EADn h\xE0nh hi\u1EC7u chu\u1EA9n ch\xE9o h\xE0ng tu\u1EA7n gi\u1EEFa QA n\u1ED9i b\u1ED9, Team Lead v\xE0 BPO." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Coaching & V\u0103n h\xF3a", desc: "Hu\u1EA5n luy\u1EC7n Coaching GROW/SBI v\xE0 lan t\u1ECFa ch\u01B0\u01A1ng tr\xECnh \u0110\u1EA1i s\u1EE9 T\u1EADn t\xE2m." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Audit & Tam gi\xE1c QA", desc: "Ph\xE2n t\xEDch Pareto s\u1EEDa l\u1ED7i h\u1EC7 th\u1ED1ng v\xE0 \u0111\u1ED1i chi\u1EBFu t\u01B0\u01A1ng quan QA v\u1EDBi CSAT." }
      ],
      outro: 'M\u1ECDi ti\xEAu ch\xED ch\u1EA5m \u0111i\u1EC3m \u0111\u1EC1u ph\u1EA3i tr\u1EA3 l\u1EDDi \u0111\u01B0\u1EE3c c\xE2u h\u1ECFi: "Ti\xEAu ch\xED n\xE0y c\xF3 th\u1EF1c s\u1EF1 gi\xFAp kh\xE1ch h\xE0ng h\xE0i l\xF2ng h\u01A1n v\xE0 doanh nghi\u1EC7p an to\xE0n h\u01A1n kh\xF4ng?".'
    },
    metrics: {
      intro: "H\u1EC7 th\u1ED1ng qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng TQA chu\u1EA9n COPC \u0111\u01B0\u1EE3c ki\u1EC3m ch\u1EE9ng qua \u0111\u1ED9 ch\xEDnh x\xE1c th\u01B0\u1EDBc \u0111o, \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng to\xE0n s\xE0n v\xE0 s\u1EF1 h\xE0i l\xF2ng th\u1EF1c t\u1EBF.",
      table: [
        { category: "\u0110\u1ED9 l\u1EC7ch Calibration Ch\xE9o", indicators: "Gi\u1EA3m \u0111\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m xu\u1ED1ng m\u1EE9c chu\u1EA9n qu\u1ED1c t\u1EBF < 2.5%" },
        { category: "\u0110i\u1EC3m Ch\u1EA5t l\u01B0\u1EE3ng To\xE0n di\u1EC7n", indicators: "QA Score to\xE0n kh\u1ED1i >300 nh\xE2n s\u1EF1 \u0111\u1EA1t v\u1EEFng tr\xEAn > 95%" },
        { category: "Gi\u1EA3m Khi\u1EBFu n\u1EA1i Th\xE1i \u0111\u1ED9", indicators: "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 khi\u1EBFu n\u1EA1i li\xEAn quan th\xE1i \u0111\u1ED9 v\xE0 c\xE1ch t\u01B0 v\u1EA5n" },
        { category: "T\u1EF7 l\u1EC7 An to\xE0n L\u1ED7i Nghi\xEAm tr\u1ECDng", indicators: "Ki\u1EC3m so\xE1t l\u1ED7i Critical Error (b\u1EA3o m\u1EADt/t\xE0i ch\xEDnh) xu\u1ED1ng < 0.5%" },
        { category: "T\u01B0\u01A1ng quan QA \u2013 CSAT", indicators: "H\u1EC7 s\u1ED1 t\u01B0\u01A1ng quan \u0111\u1EA1t \u2265 0.85 ch\u1EE9ng minh th\u01B0\u1EDBc \u0111o \u0111\xFAng c\u1EA3m nh\u1EADn kh\xE1ch" },
        { category: "\u0110\u1ED9 ph\u1EE7 Coaching 1-1", indicators: "100% ca c\u1EA7n c\u1EA3i thi\u1EC7n \u0111\u01B0\u1EE3c ph\u1EA3n h\u1ED3i k\xE8m Coaching t\xEDch c\u1EF1c trong 48h" },
        { category: "H\xE0i l\xF2ng v\u1EC1 S\u1EF1 c\xF4ng b\u1EB1ng QA", indicators: "\u2265 92% nh\xE2n s\u1EF1 \u0111\xE1nh gi\xE1 quy tr\xECnh QA minh b\u1EA1ch v\xE0 gi\xFAp ph\xE1t tri\u1EC3n" }
      ],
      outro: "S\u1ED1 li\u1EC7u ch\u1EA5t l\u01B0\u1EE3ng \u0111\u01B0\u1EE3c ph\xE2n t\xEDch s\xE2u t\u1EA1i phi\xEAn h\u1ECDp Tam gi\xE1c Ch\u1EA5t l\u01B0\u1EE3ng h\xE0ng tu\u1EA7n v\xE0 b\xE1o c\xE1o \u0111i\u1EC1u h\xE0nh th\xE1ng."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c Qu\u1EA3n tr\u1ECB Ch\u1EA5t l\u01B0\u1EE3ng D\u1ECBch v\u1EE5 d\u1EABn d\u1EAFt chu\u1EA9n m\u1EF1c ch\u1EA5t l\u01B0\u1EE3ng v\xE0 v\u0103n h\xF3a ph\u1EE5ng s\u1EF1 cho h\u01A1n 300 nh\xE2n s\u1EF1, tr\u1ECDng tr\xE1ch g\u1ED3m:",
      items: [
        { role: "Thi\u1EBFt l\u1EADp chu\u1EA9n COPC", desc: "Chuy\u1EC3n h\xF3a tri\u1EBFt l\xFD qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng qu\u1ED1c t\u1EBF th\xE0nh khung TQA th\u1EF1c ti\u1EC5n ph\xF9 h\u1EE3p doanh nghi\u1EC7p." },
        { role: "C\u1EA7m c\xE2n n\u1EA3y m\u1EF1c", desc: "Ch\u1EE7 tr\xEC h\u1EC7 th\u1ED1ng Calibration h\xE0ng tu\u1EA7n gi\u1EEF \u0111\u1ED9 l\u1EC7ch < 2.5% v\xE0 b\u1EA3o \u0111\u1EA3m c\xF4ng b\u1EB1ng tuy\u1EC7t \u0111\u1ED1i." },
        { role: "\u0110\u1ED5i m\u1EDBi vai tr\xF2 QA", desc: 'Chuy\u1EC3n h\xF3a \u0111\u1ED9i ng\u0169 QA t\u1EEB "ki\u1EC3m tra b\u1EAFt l\u1ED7i" sang "ng\u01B0\u1EDDi b\u1EA1n \u0111\u1ED3ng h\xE0nh n\xE2ng t\u1EA7m k\u1EF9 n\u0103ng".' },
        { role: "K\u1EBFt n\u1ED1i Tam gi\xE1c QA", desc: "Ph\u1ED1i h\u1EE3p QA \u2013 \u0110\xE0o t\u1EA1o \u2013 Quy tr\xECnh \u0111\u1EC3 s\u1EEDa ngay nh\u1EEFng \u0111i\u1EC3m ngh\u1EBDn h\u1EC7 th\u1ED1ng g\xE2y l\u1ED7i t\u1EADp th\u1EC3." },
        { role: "Ki\u1EC3m ch\u1EE9ng kh\xE1ch h\xE0ng", desc: '\u0110\u1ED1i chi\u1EBFu ch\u1EB7t ch\u1EBD \u0111i\u1EC3m QA n\u1ED9i b\u1ED9 v\u1EDBi CSAT v\xE0 Mystery Shopping \u0111\u1EC3 tr\xE1nh "t\u1EF1 ch\u1EA5m \u0111\u1EB9p".' },
        { role: "X\xE2y d\u1EF1ng v\u0103n h\xF3a", desc: "Th\xFAc \u0111\u1EA9y c\xE1c nghi th\u1EE9c Golden Voice, \u0110\u1EA1i s\u1EE9 T\u1EADn t\xE2m \u0111\u01B0a Customer-Centric th\xE0nh th\xF3i quen." },
        { role: "B\u1EA3o v\u1EC7 an to\xE0n r\u1EE7i ro", desc: "Ki\u1EC3m so\xE1t nghi\xEAm ng\u1EB7t nh\xF3m l\u1ED7i b\u1EA3o m\u1EADt v\xE0 tu\xE2n th\u1EE7 quy \u0111\u1ECBnh t\xE0i ch\xEDnh \u2013 ph\xE1p l\xFD." }
      ]
    },
    expectedOutcomes: {
      intro: "Khung TQA COPC v\xE0 V\u0103n h\xF3a Kh\xE1ch h\xE0ng t\u1EA1o ra m\xF4i tr\u01B0\u1EDDng l\xE0m vi\u1EC7c v\u1EEBa chu\u1EA9n m\u1EF1c k\u1EF7 lu\u1EADt v\u1EEBa tr\xE0n \u0111\u1EA7y nhi\u1EC7t huy\u1EBFt ph\u1EE5ng s\u1EF1:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "H\xECnh th\xE0nh h\u1EC7 th\u1ED1ng \u0111\u1EA3m b\u1EA3o ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED9c l\u1EADp, minh b\u1EA1ch, k\u1EBFt n\u1ED1i ch\u1EB7t ch\u1EBD tr\xEAn quy m\xF4 >300 ng\u01B0\u1EDDi." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "QA Score v\u01B0\u1EE3t 95%, \u0111\u1ED9 l\u1EC7ch calibration <2.5% v\xE0 gi\u1EA3m 30% khi\u1EBFu n\u1EA1i v\u1EC1 th\xE1i \u0111\u1ED9 ph\u1EE5c v\u1EE5." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent kh\xF4ng c\xF2n s\u1EE3 QA; ch\u1EE7 \u0111\u1ED9ng l\u1EAFng nghe ph\u1EA3n h\u1ED3i Coaching GROW \u0111\u1EC3 ho\xE0n thi\u1EC7n b\u1EA3n th\xE2n." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "H\u1EC7 th\u1ED1ng ch\u1EA5m \u0111i\u1EC3m, ph\u1EA3n bi\u1EC7n minh b\u1EA1ch v\xE0 Dashboard Error Pareto v\u1EADn h\xE0nh \u0111\u1ED3ng b\u1ED9." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Tr\u1EA3i nghi\u1EC7m ch\u1EA5t l\u01B0\u1EE3ng t\u01B0 v\u1EA5n chu\u1EA9n m\u1EF1c, \u1EA5m \xE1p v\xE0 \u0111\xE1ng tin c\u1EADy \u1EDF m\u1ECDi cu\u1ED9c g\u1ECDi hay tin nh\u1EAFn." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Gi\u1EA3m thi\u1EC3u r\u1EE7i ro tu\xE2n th\u1EE7 ph\xE1p l\xFD, b\u1EA3o v\u1EC7 h\xECnh \u1EA3nh th\u01B0\u01A1ng hi\u1EC7u theo ti\xEAu chu\u1EA9n qu\u1ED1c t\u1EBF COPC." }
      ],
      outro: "Chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng TQA COPC ti\u1EBFp t\u1EE5c l\xE0 n\u1EC1n t\u1EA3ng v\u1EEFng ch\u1EAFc cho b\u01B0\u1EDBc ti\u1EBFn t\u1EF1 \u0111\u1ED9ng h\xF3a ch\u1EA5m \u0111i\u1EC3m Auto-QA b\u1EB1ng tr\xED tu\u1EC7 nh\xE2n t\u1EA1o."
    },
    philosophy: {
      paragraphs: [
        'Ch\u1EA5t l\u01B0\u1EE3ng kh\xF4ng th\u1EC3 \u0111\u01B0\u1EE3c "ki\u1EC3m tra" m\xE0 c\xF3 \u2014 ch\u1EA5t l\u01B0\u1EE3ng ph\u1EA3i \u0111\u01B0\u1EE3c thi\u1EBFt k\u1EBF v\xE0 nu\xF4i d\u01B0\u1EE1ng t\u1EEB v\u0103n h\xF3a. N\u1EBFu \u0111\u1ED9i ng\u0169 ch\u1EC9 l\xE0m t\u1ED1t v\xEC s\u1EE3 b\u1ECB QA tr\u1EEB \u0111i\u1EC3m, ngay khi kh\xF4ng c\xF3 ng\u01B0\u1EDDi nghe l\xE9n, ch\u1EA5t l\u01B0\u1EE3ng s\u1EBD r\u01A1i r\u1EE5ng t\u1EE9c th\xEC.',
        "S\u1EE9 m\u1EC7nh th\u1EF1c s\u1EF1 c\u1EE7a ng\u01B0\u1EDDi l\xE0m Qu\u1EA3n tr\u1ECB Ch\u1EA5t l\u01B0\u1EE3ng kh\xF4ng ph\u1EA3i l\xE0 t\xECm ra th\u1EADt nhi\u1EC1u l\u1ED7i \u0111\u1EC3 ph\u1EA1t nh\xE2n vi\xEAn, m\xE0 l\xE0 gi\xFAp h\u1ECD nh\xECn th\u1EA5y phi\xEAn b\u1EA3n ph\u1EE5c v\u1EE5 t\u1ED1t h\u01A1n c\u1EE7a ch\xEDnh m\xECnh v\xE0 s\u1EEDa ch\u1EEFa nh\u1EEFng l\u1ED7 h\u1ED5ng quy tr\xECnh \u0111ang khi\u1EBFn h\u1ECD v\u1EA5p ng\xE3.",
        "Khi chu\u1EA9n m\u1EF1c qu\u1ED1c t\u1EBF COPC h\xF2a quy\u1EC7n c\xF9ng tr\xE1i tim th\u1EA5u c\u1EA3m, s\u1EF1 t\u1EADn t\xE2m s\u1EBD tr\u1EDF th\xE0nh b\u1EA3n n\u0103ng t\u1EF1 nhi\xEAn c\u1EE7a c\u1EA3 t\u1EADp th\u1EC3."
      ],
      coreMessage: "Ti\xEAu chu\u1EA9n qu\u1ED1c t\u1EBF, ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED3ng nh\u1EA5t, t\u1EADn t\xE2m ph\u1EE5ng s\u1EF1."
    }
  }
};

// src/data/projectSpecs/techSpecs.ts
var TECH_SPECS = {
  p4_1: {
    subtitleEn: "Enterprise CRM Architecture & 360-Degree Customer Profile Platform",
    tagline: "H\u1ED3 s\u01A1 360 \u0111\u1ED9 \u2013 T\xEDch h\u1EE3p Core th\u1EDDi gian th\u1EF1c \u2013 CTI Pop-up t\u1EE9c th\xEC \u2013 Gi\u1EA3m 65% th\u1EDDi gian tra c\u1EE9u.",
    overview: [
      "X\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng CRM v\xE0 h\u1ED3 s\u01A1 kh\xE1ch h\xE0ng 360 l\xE0 d\u1EF1 \xE1n ki\u1EBFn tr\xFAc c\xF4ng ngh\u1EC7 l\xF5i cho kh\u1ED1i d\u1ECBch v\u1EE5 ph\u1EE5c v\u1EE5 h\u01A1n 5 tri\u1EC7u t\xE0i kho\u1EA3n ng\u01B0\u1EDDi d\xF9ng (nh\u01B0 m\xF4 h\xECnh MoMo Admin / Finviet CRM), h\u1EE3p nh\u1EA5t to\xE0n b\u1ED9 d\u1EEF li\u1EC7u \u0111\u1ECBnh danh, l\u1ECBch s\u1EED giao d\u1ECBch t\xE0i ch\xEDnh, nh\u1EADt k\xFD t\u01B0\u01A1ng t\xE1c \u0111a k\xEAnh v\xE0 tr\u1EA1ng th\xE1i x\u1EED l\xFD khi\u1EBFu n\u1EA1i v\u1EC1 m\u1ED9t giao di\u1EC7n duy nh\u1EA5t.",
      "D\u1EF1 \xE1n ch\u1EA5m d\u1EE9t c\u1EA3nh nh\xE2n vi\xEAn ph\u1EA3i m\u1EDF 4\u20135 m\xE0n h\xECnh ph\u1EA7n m\u1EC1m kh\xE1c nhau \u0111\u1EC3 gh\xE9p n\u1ED1i d\u1EEF li\u1EC7u khi kh\xE1ch h\xE0ng g\u1ECDi l\xEAn t\u1ED5ng \u0111\xE0i. B\u1EB1ng t\xEDch h\u1EE3p API th\u1EDDi gian th\u1EF1c v\u1EDBi Core Banking, m\xE1y ch\u1EE7 \u1EE9ng d\u1EE5ng v\xE0 t\u1ED5ng \u0111\xE0i CTI, h\u1EC7 th\u1ED1ng t\u1EF1 \u0111\u1ED9ng b\u1EADt h\u1ED3 s\u01A1 to\xE0n c\u1EA3nh kh\xE1ch h\xE0ng ngay kho\u1EA3nh kh\u1EAFc chu\xF4ng reo.",
      "V\u1EDBi vai tr\xF2 Ch\u1EE7 s\u1EDF h\u1EEFu & Ki\u1EBFn tr\xFAc s\u01B0 H\u1EC7 th\u1ED1ng CRM, tr\u1ECDng t\xE2m l\xE0 c\xE2n b\u1EB1ng ho\xE0n h\u1EA3o gi\u1EEFa t\u1ED1c \u0111\u1ED9 thao t\xE1c t\u1ED1i \u01B0u cho Agent (gi\u1EA3m 65% th\u1EDDi gian tra c\u1EE9u v\xE0 gi\u1EA3m 40 gi\xE2y AHT/cu\u1ED9c g\u1ECDi) v\u1EDBi k\u1EF7 lu\u1EADt b\u1EA3o m\u1EADt th\xF4ng tin t\xE0i ch\xEDnh ch\u1EB7t ch\u1EBD theo chu\u1EA9n ph\xE2n quy\u1EC1n RBAC."
    ],
    context: {
      intro: "Khi l\u01B0\u1EE3ng t\xE0i kho\u1EA3n v\u01B0\u1EE3t m\u1ED1c h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng v\xE0 s\u1EA3n ph\u1EA9m m\u1EDF r\u1ED9ng \u0111a d\u1ECBch v\u1EE5, h\u1EA1 t\u1EA7ng qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u c\u0169 b\u1ED9c l\u1ED9 7 \u0111i\u1EC3m ngh\u1EBDn nghi\xEAm tr\u1ECDng:",
      challenges: [
        "Th\xF4ng tin c\xE1 nh\xE2n, l\u1ECBch s\u1EED v\xED/giao d\u1ECBch, \u0111\u1ED1i so\xE1t ng\xE2n h\xE0ng v\xE0 l\u1ECBch s\u1EED ticket n\u1EB1m ph\xE2n m\u1EA3nh tr\xEAn 4\u20135 h\u1EC7 th\u1ED1ng n\u1ED9i b\u1ED9 t\xE1ch r\u1EDDi.",
        "Agent m\u1EA5t 40\u201360 gi\xE2y \u0111\u1EA7u m\u1ED7i cu\u1ED9c g\u1ECDi ch\u1EC9 \u0111\u1EC3 h\u1ECFi th\xF4ng tin, sao ch\xE9p m\xE3 giao d\u1ECBch v\xE0 chuy\u1EC3n tab tra c\u1EE9u gi\u1EEFa c\xE1c c\xF4ng c\u1EE5.",
        "M\xE0n h\xECnh c\u0169 thi\u1EBFt k\u1EBF theo g\xF3c nh\xECn k\u1EF9 s\u01B0 d\u1EEF li\u1EC7u v\u1EDBi h\xE0ng ch\u1EE5c b\u1EA3ng bi\u1EC3u r\u1EDDi r\u1EA1c, nh\xE2n vi\xEAn m\u1EDBi r\u1EA5t d\u1EC5 nh\xECn nh\u1EA7m ho\u1EB7c b\u1ECF s\xF3t l\u1ED7i.",
        "Khi kh\xE1ch g\u1ECDi l\xEAn Hotline, nh\xE2n vi\xEAn kh\xF4ng bi\u1EBFt kh\xE1ch v\u1EEBa m\u1EDF chat h\u1ED7 tr\u1EE3 ho\u1EB7c v\u1EEBa g\u1EB7p l\u1ED7i giao d\u1ECBch th\u1EA5t b\u1EA1i n\xE0o tr\u01B0\u1EDBc \u0111\xF3 5 ph\xFAt.",
        "Ph\xE2n quy\u1EC1n truy c\u1EADp l\u1ECFng l\u1EBBo: ho\u1EB7c kh\xF3a qu\xE1 ch\u1EB7t khi\u1EBFn Agent kh\xF4ng \u0111\u1EE7 th\xF4ng tin x\u1EED l\xFD, ho\u1EB7c m\u1EDF qu\xE1 r\u1ED9ng g\xE2y r\u1EE7i ro l\u1ED9 d\u1EEF li\u1EC7u nh\u1EA1y c\u1EA3m.",
        "M\u1ED7i l\u1EA7n c\u1EA7n tra c\u1EE9u l\u1ED7i ph\u1EE9c t\u1EA1p, CSKH ph\u1EA3i nh\u1EAFn tin th\u1EE7 c\xF4ng nh\u1EDD k\u1EF9 s\u01B0 IT ch\u1EA1y c\xE2u l\u1EC7nh truy v\u1EA5n c\u01A1 s\u1EDF d\u1EEF li\u1EC7u m\u1EA5t h\xE0ng gi\u1EDD.",
        "D\u1EEF li\u1EC7u ticket ghi nh\u1EADn tr\xEAn c\xE1c c\xF4ng c\u1EE5 c\u0169 thi\u1EBFu li\xEAn k\u1EBFt m\xE3 \u0111\u1ECBnh danh chu\u1EA9n v\u1EDBi Core System khi\u1EBFn vi\u1EC7c b\xE1o c\xE1o nguy\xEAn nh\xE2n g\u1EB7p nhi\u1EC1u sai l\u1EC7ch."
      ],
      challengeTitles: [
        "D\u1EEF li\u1EC7u ph\xE2n m\u1EA3nh 5 n\u01A1i",
        "M\u1EA5t 60s tra c\u1EE9u",
        "Giao di\u1EC7n r\u1ED1i m\u1EAFt",
        "M\xF9 ng\u1EEF c\u1EA3nh v\u1EEBa x\u1EA3y ra",
        "L\u1ED7 h\u1ED5ng ph\xE2n quy\u1EC1n",
        "Ph\u1EE5 thu\u1ED9c truy v\u1EA5n IT",
        "\u0110\u1EE9t m\xE3 \u0111\u1ECBnh danh"
      ],
      conclusion: "C\u1EA7n ki\u1EBFn tr\xFAc l\u1EA1i n\u1EC1n t\u1EA3ng CRM 360 \u0111\u1ED9 h\u1EE3p nh\u1EA5t API Core theo th\u1EDDi gian th\u1EF1c, t\xEDch h\u1EE3p CTI Screen Pop-up v\xE0 chu\u1EA9n h\xF3a ph\xE2n quy\u1EC1n b\u1EA3o m\u1EADt RBAC."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu ki\u1EBFn tr\xFAc d\u1EEF li\u1EC7u 360",
        items: [
          "H\u1EE3p nh\u1EA5t 100% th\xF4ng tin \u0111\u1ECBnh danh KYC, l\u1ECBch s\u1EED giao d\u1ECBch, tr\u1EA1ng th\xE1i thi\u1EBFt b\u1ECB, \u01B0u \u0111\xE3i v\xE0 l\u1ECBch s\u1EED t\u01B0\u01A1ng t\xE1c \u0111a k\xEAnh cho >5 tri\u1EC7u t\xE0i kho\u1EA3n v\u1EC1 m\u1ED9t m\xE0n h\xECnh duy nh\u1EA5t.",
          "K\u1EBFt n\u1ED1i API th\u1EDDi gian th\u1EF1c v\u1EDBi h\u1EC7 th\u1ED1ng Core t\xE0i ch\xEDnh/\u1EE9ng d\u1EE5ng \u0111\u1EA1t \u0111\u1ED9 tr\u1EC5 hi\u1EC3n th\u1ECB < 1.5 gi\xE2y.",
          "Chu\u1EA9n h\xF3a Unified Customer Key li\xEAn k\u1EBFt xuy\xEAn su\u1ED1t d\u1EEF li\u1EC7u gi\u1EEFa T\u1ED5ng \u0111\xE0i, Chat, App v\xE0 Back-office."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1c \u0111\u1ED9 & n\u0103ng su\u1EA5t Agent",
        items: [
          "T\xEDch h\u1EE3p CTI Screen Pop-up t\u1EF1 \u0111\u1ED9ng hi\u1EC3n th\u1ECB h\u1ED3 s\u01A1 kh\xE1ch h\xE0ng v\xE0 giao d\u1ECBch l\u1ED7i g\u1EA7n nh\u1EA5t ngay khi cu\u1ED9c g\u1ECDi \u0111\u1ED5 chu\xF4ng.",
          "Gi\u1EA3m 65% th\u1EDDi gian tra c\u1EE9u th\xF4ng tin c\u1EE7a Agent, r\xFAt ng\u1EAFn th\u1EDDi gian x\u1EED l\xFD trung b\xECnh (AHT) th\xEAm 40 gi\xE2y/cu\u1ED9c g\u1ECDi.",
          "N\xE2ng n\u0103ng su\u1EA5t gi\u1EA3i quy\u1EBFt ticket/ng\xE0y c\u1EE7a to\xE0n \u0111\u1ED9i ng\u0169 l\xEAn +30% nh\u1EDD thao t\xE1c 1 m\xE0n h\xECnh v\xE0 ph\xEDm t\u1EAFt nhanh."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu b\u1EA3o m\u1EADt & t\u1EF1 ch\u1EE7 v\u1EADn h\xE0nh",
        items: [
          "\xC1p d\u1EE5ng ph\xE2n quy\u1EC1n truy c\u1EADp theo vai tr\xF2 (RBAC), che gi\u1EA5u d\u1EEF li\u1EC7u nh\u1EA1y c\u1EA3m (Data Masking) v\xE0 l\u01B0u v\u1EBFt ki\u1EC3m to\xE1n (Audit Log) 100% thao t\xE1c xem/s\u1EEDa.",
          "Cung c\u1EA5p c\xE1c c\xF4ng c\u1EE5 ki\u1EC3m tra tr\u1EA1ng th\xE1i giao d\u1ECBch an to\xE0n ngay tr\xEAn CRM gi\xFAp CSKH t\u1EF1 gi\u1EA3i quy\u1EBFt 85% ca kh\xF4ng c\u1EA7n nh\u1EDD IT truy v\u1EA5n DB.",
          "Thi\u1EBFt k\u1EBF ki\u1EBFn tr\xFAc m\xF4-\u0111un d\u1EC5 d\xE0ng c\u1EAFm th\xEAm c\xE1c s\u1EA3n ph\u1EA9m d\u1ECBch v\u1EE5 m\u1EDBi khi h\u1EC7 sinh th\xE1i m\u1EDF r\u1ED9ng."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Kh\u1EA3o s\xE1t thao t\xE1c hi\u1EC7n tr\u01B0\u1EDDng & thi\u1EBFt k\u1EBF Ki\u1EBFn tr\xFAc D\u1EEF li\u1EC7u 360",
        intro: "X\xE1c \u0111\u1ECBnh ch\xEDnh x\xE1c nh\u1EEFng tr\u01B0\u1EDDng th\xF4ng tin n\xE0o Agent c\u1EA7n nh\xECn th\u1EA5y trong 5 gi\xE2y \u0111\u1EA7u ti\xEAn khi ti\u1EBFp nh\u1EADn kh\xE1ch.",
        tasks: [
          "Ng\u1ED3i tr\u1EF1c ti\u1EBFp c\xF9ng Agent Tuy\u1EBFn 1, Tuy\u1EBFn 2 v\xE0 Fraud/Risk \u0111\u1EC3 ghi nh\u1EADn to\xE0n b\u1ED9 lu\u1ED3ng tra c\u1EE9u th\xF4ng tin cho 30 nghi\u1EC7p v\u1EE5 ph\u1ED5 bi\u1EBFn nh\u1EA5t.",
          "L\u1EADp b\u1EA3n \u0111\u1ED3 ngu\u1ED3n d\u1EEF li\u1EC7u (Data Lineage) t\u1EEB Core Banking, Payment Gateway, App Backend, Telephony v\xE0 Legacy Helpdesk.",
          "Thi\u1EBFt k\u1EBF m\xF4 h\xECnh d\u1EEF li\u1EC7u Customer 360 Entity g\u1ED3m 4 kh\u1ED1i: H\u1ED3 s\u01A1 \u0111\u1ECBnh danh & Ph\xE2n h\u1EA1ng \u2192 D\xF2ng ti\u1EC1n & Giao d\u1ECBch \u2192 Thi\u1EBFt b\u1ECB & An to\xE0n \u2192 L\u1ECBch s\u1EED T\u01B0\u01A1ng t\xE1c & Ticket.",
          "\u0110\u1ECBnh ngh\u0129a h\u1EE3p \u0111\u1ED3ng API (API Contract) th\u1EDDi gian th\u1EF1c gi\u1EEFa CRM v\xE0 c\xE1c h\u1EC7 th\u1ED1ng l\xF5i v\u1EDBi c\u01A1 ch\u1EBF Caching th\xF4ng minh gi\u1EA3m t\u1EA3i Core.",
          "Th\u1ED1ng nh\u1EA5t chu\u1EA9n l\u01B0u tr\u1EEF m\xE3 giao d\u1ECBch, m\xE3 l\u1ED7i d\u1EC5 hi\u1EC3u (Human-readable Error Translation) thay cho m\xE3 k\u1EF9 thu\u1EADt kh\xF3 \u0111\u1ECDc."
        ],
        deliverable: "B\u1EA3n \u0111\u1ED3 Ki\u1EBFn tr\xFAc CRM 360 v\xE0 \u0110\u1EB7c t\u1EA3 T\xEDch h\u1EE3p API Core System."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Thi\u1EBFt k\u1EBF giao di\u1EC7n UI/UX t\u1ED1i gi\u1EA3n cho t\u1ED1c \u0111\u1ED9 x\u1EED l\xFD cao (Single View)",
        intro: "Bi\u1EBFn m\xE0n h\xECnh l\xE0m vi\u1EC7c d\xE0y \u0111\u1EB7c ch\u1EEF th\xE0nh b\u1EA3ng \u0111i\u1EC1u khi\u1EC3n tr\u1EF1c quan s\u1EAFp x\u1EBFp theo th\u1EE9 t\u1EF1 \u01B0u ti\xEAn \u0111\u1ECDc m\u1EAFt.",
        tasks: [
          "Thi\u1EBFt k\u1EBF b\u1ED1 c\u1EE5c 3 c\u1ED9t chu\u1EA9n: C\u1ED9t tr\xE1i (Th\xF4ng tin kh\xE1ch h\xE0ng & Tr\u1EA1ng th\xE1i b\u1EA3o m\u1EADt) \u2013 C\u1ED9t gi\u1EEFa (D\xF2ng th\u1EDDi gian giao d\u1ECBch & T\u01B0\u01A1ng t\xE1c h\u1EE3p nh\u1EA5t) \u2013 C\u1ED9t ph\u1EA3i (Thao t\xE1c Ticket, Macro & Knowledge Base).",
          "\u0110\xE1nh d\u1EA5u m\xE0u tr\u1EF1c quan cho c\xE1c giao d\u1ECBch th\u1EA5t b\u1EA1i, \u0111ang treo ho\u1EB7c c\u1EA3nh b\xE1o r\u1EE7i ro gian l\u1EADn \u0111\u1EC3 Agent nh\xECn th\u1EA5y ngay kh\xF4ng c\u1EA7n cu\u1ED9n trang.",
          "T\xEDch h\u1EE3p b\u1ED9 l\u1ECDc th\xF4ng minh theo ng\xE0y, lo\u1EA1i d\u1ECBch v\u1EE5 v\xE0 t\u1EEB kh\xF3a m\xE3 giao d\u1ECBch ngay tr\xEAn khung l\u1ECBch s\u1EED.",
          "B\u1ED5 sung n\xFAt sao ch\xE9p nhanh 1-click m\xE3 tham chi\u1EBFu v\xE0 t\u1EF1 \u0111\u1ED9ng \u0111\xEDnh k\xE8m chi ti\u1EBFt giao d\u1ECBch v\xE0o m\u1EABu chuy\u1EC3n c\u1EA5p IT/K\u1EBF to\xE1n.",
          "Ki\u1EC3m th\u1EED giao di\u1EC7n (Usability Testing) tr\u1EF1c ti\u1EBFp v\u1EDBi 15 Agent \u0111\u1EC3 c\u1EAFt gi\u1EA3m m\u1ECDi thao t\xE1c cu\u1ED9n v\xE0 b\u1EA5m th\u1EEBa."
        ],
        note: "M\u1ECDi th\xF4ng tin t\u1ED1i quan tr\u1ECDng \u0111\u1EC1u n\u1EB1m trong v\xF9ng m\xE0n h\xECnh \u0111\u1EA7u ti\xEAn (Above the fold) kh\xF4ng c\u1EA7n k\xE9o chu\u1ED9t.",
        deliverable: "B\u1ED9 Thi\u1EBFt k\u1EBF UI/UX CRM 360 (Single View) t\u1ED1i \u01B0u t\u1ED1c \u0111\u1ED9 thao t\xE1c tuy\u1EBFn \u0111\u1EA7u."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "T\xEDch h\u1EE3p CTI Screen Pop-up & \u0111\u1ED3ng b\u1ED9 ng\u1EEF c\u1EA3nh \u0111a k\xEAnh",
        intro: "K\u1EBFt n\u1ED1i t\u1ED5ng \u0111\xE0i tho\u1EA1i v\xE0 chat v\u1EDBi CRM \u0111\u1EC3 th\xF4ng tin kh\xE1ch h\xE0ng t\u1EF1 \u0111\u1ED9ng hi\u1EC7n ra \u0111\xF3n \u0111\u1EA7u nh\xE2n vi\xEAn.",
        tasks: [
          "T\xEDch h\u1EE3p giao th\u1EE9c CTI gi\u1EEFa t\u1ED5ng \u0111\xE0i tho\u1EA1i v\xE0 CRM: khi cu\u1ED9c g\u1ECDi v\xE0o qua s\u1ED1 \u0111\u0103ng k\xFD ho\u1EB7c x\xE1c th\u1EF1c IVR, m\xE0n h\xECnh t\u1EF1 \u0111\u1ED9ng m\u1EDF \u0111\xFAng h\u1ED3 s\u01A1 kh\xE1ch h\xE0ng.",
          "Hi\u1EC3n th\u1ECB banner c\u1EA3nh b\xE1o n\xF3ng n\u1EBFu kh\xE1ch h\xE0ng v\u1EEBa c\xF3 giao d\u1ECBch l\u1ED7i trong 30 ph\xFAt qua ho\u1EB7c v\u1EEBa g\u1ECDi l\u1EA1i l\u1EA7n th\u1EE9 2 trong ng\xE0y (Repeat Caller).",
          "\u0110\u1ED3ng b\u1ED9 file ghi \xE2m cu\u1ED9c g\u1ECDi, b\u1EA3n t\xF3m t\u1EAFt chat v\xE0 nh\u1EADt k\xFD chuy\u1EC3n c\u1EA5p v\u1EC1 chung D\xF2ng th\u1EDDi gian T\u01B0\u01A1ng t\xE1c (Interaction Timeline).",
          "Cho ph\xE9p nh\xE2n vi\xEAn th\u1EF1c hi\u1EC7n g\u1ECDi ra ngay (Click-to-Call) t\u1EEB s\u1ED1 \u0111i\u1EC7n tho\u1EA1i tr\xEAn h\u1ED3 s\u01A1 ticket.",
          "T\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n tr\u01B0\u1EDBc (Pre-fill) th\xF4ng tin kh\xE1ch h\xE0ng v\xE0 lo\u1EA1i d\u1ECBch v\u1EE5 v\xE0o phi\u1EBFu t\u1EA1o ticket m\u1EDBi."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng CTI Screen Pop-up Realtime v\xE0 D\xF2ng th\u1EDDi gian T\u01B0\u01A1ng t\xE1c \u0110a k\xEAnh H\u1EE3p nh\u1EA5t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Ph\xE2n quy\u1EC1n b\u1EA3o m\u1EADt RBAC, Data Masking & Audit Log to\xE0n di\u1EC7n",
        intro: "B\u1EA3o v\u1EC7 an to\xE0n tuy\u1EC7t \u0111\u1ED1i d\u1EEF li\u1EC7u t\xE0i ch\xEDnh v\xE0 th\xF4ng tin c\xE1 nh\xE2n c\u1EE7a h\u01A1n 5 tri\u1EC7u kh\xE1ch h\xE0ng.",
        tasks: [
          "Thi\u1EBFt k\u1EBF ma tr\u1EADn ph\xE2n quy\u1EC1n RBAC chi ti\u1EBFt theo 6 c\u1EA5p: Agent BPO, Agent In-house, Tuy\u1EBFn 2, Fraud/Risk, QA v\xE0 Qu\u1EA3n tr\u1ECB vi\xEAn.",
          "\xC1p d\u1EE5ng che gi\u1EA5u m\u1EB7c \u0111\u1ECBnh th\xF4ng tin nh\u1EA1y c\u1EA3m (CCCD, s\u1ED1 th\u1EBB, s\u1ED1 d\u01B0 chi ti\u1EBFt) \u2014 ch\u1EC9 hi\u1EC3n th\u1ECB t\u1EA1m th\u1EDDi khi qua b\u01B0\u1EDBc x\xE1c th\u1EF1c kh\xE1ch h\xE0ng v\xE0 ghi nh\u1EADn l\xFD do xem.",
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng ph\xE1t hi\u1EC7n truy v\u1EA5n h\xE0ng lo\u1EA1t b\u1EA5t th\u01B0\u1EDDng (Anti-scraping Alert) ch\u1EB7n nguy c\u01A1 nh\xE2n vi\xEAn xem tr\u1ED9m d\u1EEF li\u1EC7u ng\u01B0\u1EDDi n\u1ED5i ti\u1EBFng ho\u1EB7c \u0111\xE1nh c\u1EAFp danh s\xE1ch.",
          "Ghi nh\u1EADt k\xFD ki\u1EC3m to\xE1n b\u1EA5t bi\u1EBFn (Immutable Audit Log) ghi l\u1EA1i ai \u0111\xE3 xem, xu\u1EA5t ho\u1EB7c s\u1EEDa tr\u01B0\u1EDDng d\u1EEF li\u1EC7u n\xE0o v\xE0o th\u1EDDi \u0111i\u1EC3m n\xE0o.",
          "Ph\u1ED1i h\u1EE3p B\u1ED9 ph\u1EADn An to\xE0n Th\xF4ng tin ki\u1EC3m th\u1EED th\xE2m nh\u1EADp (Pentest) tr\u01B0\u1EDBc khi \u0111\u01B0a h\u1EC7 th\u1ED1ng v\xE0o v\u1EADn h\xE0nh th\u1EADt."
        ],
        deliverable: "Ma tr\u1EADn Ph\xE2n quy\u1EC1n B\u1EA3o m\u1EADt RBAC, C\u01A1 ch\u1EBF Data Masking v\xE0 H\u1EC7 th\u1ED1ng Audit Log."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "X\xE2y d\u1EF1ng b\u1ED9 c\xF4ng c\u1EE5 t\u1EF1 tra c\u1EE9u & x\u1EED l\xFD tr\u1EF1c ti\u1EBFp (Self-Tooling)",
        intro: "Trao cho CSKH kh\u1EA3 n\u0103ng ki\u1EC3m tra k\u1EF9 thu\u1EADt an to\xE0n ngay tr\xEAn CRM m\xE0 kh\xF4ng ph\u1EA3i ch\u1EDD IT h\u1ED7 tr\u1EE3.",
        tasks: [
          "X\xE2y d\u1EF1ng c\xE1c n\xFAt ki\u1EC3m tra tr\u1EA1ng th\xE1i giao d\u1ECBch li\xEAn ng\xE2n h\xE0ng (Check Transaction Status) tr\u1EF1c quan ch\u1EC9 tr\u1EA3 v\u1EC1 k\u1EBFt qu\u1EA3 nghi\u1EC7p v\u1EE5 an to\xE0n.",
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng h\u1ED7 tr\u1EE3 m\u1EDF kh\xF3a t\u1EA1m th\u1EDDi, g\u1EEDi l\u1EA1i th\xF4ng b\xE1o bi\u1EBFn \u0111\u1ED9ng, ki\u1EC3m tra tr\u1EA1ng th\xE1i nh\u1EADn th\u01B0\u1EDFng khuy\u1EBFn m\xE3i theo \u0111\xFAng th\u1EA9m quy\u1EC1n.",
          "X\xE2y d\u1EF1ng lu\u1ED3ng t\u1EA1o y\xEAu c\u1EA7u \u0111\u1ED1i so\xE1t ho\u1EB7c ho\xE0n ti\u1EC1n chu\u1EA9n h\xF3a c\xF3 ki\u1EC3m tra ch\xE9o 2 l\u1EDBp (Maker \u2013 Checker) ngay trong CRM.",
          "Hi\u1EC3n th\u1ECB g\u1EE3i \xFD nguy\xEAn nh\xE2n v\xE0 h\u01B0\u1EDBng d\u1EABn x\u1EED l\xFD ngay c\u1EA1nh t\u1EEBng m\xE3 l\u1ED7i giao d\u1ECBch.",
          "Gi\u1EA3m thi\u1EC3u t\u1ED1i \u0111a thao t\xE1c chuy\u1EC3n ticket sang k\u1EF9 thu\u1EADt \u0111\u1ED1i v\u1EDBi c\xE1c v\u1EA5n \u0111\u1EC1 tra c\u1EE9u th\xF4ng th\u01B0\u1EDDng."
        ],
        deliverable: "B\u1ED9 C\xF4ng c\u1EE5 Tra c\u1EE9u \u2013 X\u1EED l\xFD Nghi\u1EC7p v\u1EE5 Tr\u1EF1c ti\u1EBFp t\xEDch h\u1EE3p Quy tr\xECnh Maker\u2013Checker."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Di chuy\u1EC3n d\u1EEF li\u1EC7u l\u1ECBch s\u1EED, ki\u1EC3m th\u1EED t\u1EA3i & chuy\u1EC3n \u0111\u1ED5i h\u1EC7 th\u1ED1ng",
        intro: "\u0110\u01B0a to\xE0n b\u1ED9 d\u1EEF li\u1EC7u l\u1ECBch s\u1EED h\xE0ng tri\u1EC7u t\xE0i kho\u1EA3n sang n\u1EC1n t\u1EA3ng CRM m\u1EDBi an to\xE0n tuy\u1EC7t \u0111\u1ED1i.",
        tasks: [
          "L\u1EADp k\u1ECBch b\u1EA3n l\xE0m s\u1EA1ch, \xE1nh x\u1EA1 v\xE0 di chuy\u1EC3n d\u1EEF li\u1EC7u (Data Migration) to\xE0n b\u1ED9 ticket c\u0169 v\xE0 ghi ch\xFA kh\xE1ch h\xE0ng quan tr\u1ECDng.",
          "Ch\u1EA1y ki\u1EC3m th\u1EED hi\u1EC7u n\u0103ng ch\u1ECBu t\u1EA3i (Load Test) v\u1EDBi h\xE0ng tr\u0103m Agent truy v\u1EA5n \u0111\u1ED3ng th\u1EDDi tr\xEAn t\u1EADp d\u1EEF li\u1EC7u >5 tri\u1EC7u t\xE0i kho\u1EA3n.",
          "Tri\u1EC3n khai ch\u1EA1y th\u1EED nghi\u1EC7m song song (Pilot Group 20% nh\xE2n s\u1EF1) trong 2 tu\u1EA7n \u0111\u1EC3 \u0111o th\u1EDDi gian AHT th\u1EF1c t\u1EBF v\xE0 s\u1EEDa c\xE1c l\u1ED7i hi\u1EC3n th\u1ECB nh\u1ECF.",
          "T\u1ED5 ch\u1EE9c \u0111\xE0o t\u1EA1o th\u1EF1c h\xE0nh tr\xEAn CRM m\u1EDBi k\u1EBFt h\u1EE3p video h\u01B0\u1EDBng d\u1EABn nhanh tr\xEAn CS Academy.",
          "Th\u1EF1c hi\u1EC7n chuy\u1EC3n \u0111\u1ED5i ch\xEDnh th\u1EE9c (Go-live) v\xE0o khung gi\u1EDD th\u1EA5p \u0111i\u1EC3m c\xF3 \u0111\u1ED9i tr\u1EF1c chi\u1EBFn IT\u2013CS h\u1ED7 tr\u1EE3 t\u1EA1i ch\u1ED7."
        ],
        deliverable: "B\xE1o c\xE1o Nghi\u1EC7m thu Di chuy\u1EC3n D\u1EEF li\u1EC7u & Load Test ch\u1ECBu t\u1EA3i >5 tri\u1EC7u t\xE0i kho\u1EA3n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "T\u1ED1i \u01B0u hi\u1EC7u n\u0103ng sau Go-live & m\u1EDF r\u1ED9ng m\xF4-\u0111un s\u1EA3n ph\u1EA9m m\u1EDBi",
        intro: "Li\xEAn t\u1EE5c tinh ch\u1EC9nh t\u1ED1c \u0111\u1ED9 ph\u1EA3n h\u1ED3i m\xE0n h\xECnh v\xE0 \u0111\u1ED3ng h\xE0nh c\xF9ng t\u1ED1c \u0111\u1ED9 ra t\xEDnh n\u0103ng m\u1EDBi c\u1EE7a doanh nghi\u1EC7p.",
        tasks: [
          "Theo d\xF5i ch\u1EC9 s\u1ED1 t\u1ED1c \u0111\u1ED9 t\u1EA3i trang CRM (Page Load Time), th\u1EDDi gian tra c\u1EE9u v\xE0 ph\u1EA3n h\u1ED3i c\u1EE7a Agent trong 30 ng\xE0y \u0111\u1EA7u.",
          "Tinh gi\u1EA3n th\xEAm c\xE1c tr\u01B0\u1EDDng nh\u1EADp li\u1EC7u th\u1EEBa khi \u0111\xF3ng ticket d\u1EF1a tr\xEAn ph\xE2n t\xEDch h\xE0nh vi click chu\u1ED9t th\u1EF1c t\u1EBF.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh CRM Integration Checklist b\u1EAFt bu\u1ED9c m\u1ED7i khi c\xF4ng ty ra m\u1EAFt d\u1ECBch v\u1EE5 m\u1EDBi \u0111\u1EC1u ph\u1EA3i \u0111\u1EA9y d\u1EEF li\u1EC7u v\u1EC1 H\u1ED3 s\u01A1 360.",
          "Chu\u1EA9n b\u1ECB s\u1EB5n n\u1EC1n t\u1EA3ng d\u1EEF li\u1EC7u CRM s\u1EA1ch \u0111\u1EC3 k\u1EBFt n\u1ED1i m\u01B0\u1EE3t m\xE0 v\u1EDBi Power BI Wallboard v\xE0 AI Copilot.",
          "\u0110o l\u01B0\u1EDDng m\u1EE9c gi\u1EA3m AHT v\xE0 m\u1EE9c t\u0103ng n\u0103ng su\u1EA5t sau 60 ng\xE0y \u0111\u1EC3 nghi\u1EC7m thu gi\xE1 tr\u1ECB \u0111\u1EA7u t\u01B0 n\u1EC1n t\u1EA3ng."
        ],
        deliverable: "B\xE1o c\xE1o Hi\u1EC7u qu\u1EA3 AHT & N\u0103ng su\u1EA5t Sau Go-live v\xE0 Quy chu\u1EA9n M\u1EDF r\u1ED9ng CRM 360."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng ph\u01B0\u01A1ng ph\xE1p Product-Led Architecture k\u1EBFt h\u1EE3p Agile Development: l\u1EA5y thao t\xE1c th\u1EF1c t\u1EBF c\u1EE7a Agent l\xE0m trung t\xE2m thi\u1EBFt k\u1EBF v\xE0 b\u1EA3o m\u1EADt l\xE0m ranh gi\u1EDBi b\u1EAFt bu\u1ED9c.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ki\u1EC3m to\xE1n & Data Map", desc: "Kh\u1EA3o s\xE1t thao t\xE1c th\u1EF1c \u0111\u1ECBa, l\u1EADp b\u1EA3n \u0111\u1ED3 API t\u1EEB Core Banking v\xE0 c\xE1c k\xEAnh." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF Single View", desc: "X\xE2y d\u1EF1ng UI/UX 3 c\u1ED9t t\u1ED1i \u01B0u t\u1ED1c \u0111\u1ED9 nh\xECn v\xE0 ki\u1EC3m th\u1EED ng\u01B0\u1EDDi d\xF9ng Agent." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "X\xE2y l\xF5i 360 & RBAC", desc: "Ph\xE1t tri\u1EC3n t\xEDch h\u1EE3p API Core, CTI Pop-up, ph\xE2n quy\u1EC1n Data Masking & Audit." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Migration & Load Test", desc: "Di chuy\u1EC3n d\u1EEF li\u1EC7u >5 tri\u1EC7u t\xE0i kho\u1EA3n, Pentest b\u1EA3o m\u1EADt v\xE0 ch\u1EA1y Pilot." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Go-live & M\u1EDF r\u1ED9ng", desc: "Chuy\u1EC3n \u0111\u1ED5i ch\xEDnh th\u1EE9c, \u0111o m\u1EE9c gi\u1EA3m AHT 40s v\xE0 c\u1EADp nh\u1EADt d\u1ECBch v\u1EE5 m\u1EDBi." }
      ],
      outro: "M\u1ECDi m\xE0n h\xECnh v\xE0 API m\u1EDBi \u0111\u1EC1u ph\u1EA3i v\u01B0\u1EE3t qua ki\u1EC3m th\u1EED t\u1EA3i cao v\xE0 th\u1EA9m \u0111\u1ECBnh an to\xE0n th\xF4ng tin tr\u01B0\u1EDBc khi ph\xE1t h\xE0nh."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 n\u1EC1n t\u1EA3ng CRM 360 \u0111\u1ED9 \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng s\u1EAFc n\xE9t qua t\u1ED1c \u0111\u1ED9 tra c\u1EE9u, th\u1EDDi gian x\u1EED l\xFD cu\u1ED9c g\u1ECDi v\xE0 t\xEDnh b\u1EA3o m\u1EADt tuy\u1EC7t \u0111\u1ED1i.",
      table: [
        { category: "Gi\u1EA3m Th\u1EDDi gian Tra c\u1EE9u", indicators: "Gi\u1EA3m 65% th\u1EDDi gian t\xECm ki\u1EBFm th\xF4ng tin l\u1ECBch s\u1EED kh\xE1ch h\xE0ng c\u1EE7a Agent" },
        { category: "T\u1ED1i \u01B0u Th\u1EDDi gian Tho\u1EA1i AHT", indicators: "Gi\u1EA3m trung b\xECnh 40 gi\xE2y/cu\u1ED9c g\u1ECDi tr\xEAn to\xE0n h\u1EC7 th\u1ED1ng" },
        { category: "T\u0103ng N\u0103ng su\u1EA5t Gi\u1EA3i quy\u1EBFt", indicators: "T\u0103ng +30% s\u1ED1 l\u01B0\u1EE3ng ticket ho\xE0n th\xE0nh ch\u1EA5t l\u01B0\u1EE3ng m\u1ED7i ng\xE0y" },
        { category: "Quy m\xF4 D\u1EEF li\u1EC7u H\u1EE3p nh\u1EA5t", indicators: "Ph\u1EE5c v\u1EE5 m\u01B0\u1EE3t m\xE0 > 5 tri\u1EC7u t\xE0i kho\u1EA3n v\u1EDBi \u0111\u1ED9 tr\u1EC5 t\u1EA3i < 1.5 gi\xE2y" },
        { category: "T\u1EF1 ch\u1EE7 Kh\xF4ng qua IT", indicators: "CSKH t\u1EF1 tra c\u1EE9u x\u1EED l\xFD 85% ca k\u1EF9 thu\u1EADt th\u01B0\u1EDDng g\u1EB7p qua Self-Tooling" },
        { category: "An to\xE0n B\u1EA3o m\u1EADt D\u1EEF li\u1EC7u", indicators: "100% \xE1p d\u1EE5ng RBAC, Data Masking & Audit Log kh\xF4ng r\xF2 r\u1EC9 d\u1EEF li\u1EC7u" },
        { category: "\u0110\u1ED9 h\xE0i l\xF2ng Nh\xE2n s\u1EF1 CRM", indicators: "\u2265 95% Agent \u0111\xE1nh gi\xE1 giao di\u1EC7n m\u1EDBi nhanh v\xE0 d\u1EC5 d\xF9ng h\u01A1n h\u1EC7 th\u1ED1ng c\u0169" }
      ],
      outro: "C\xE1c ch\u1EC9 s\u1ED1 \u0111\u1ED9 tr\u1EC5 API, AHT v\xE0 truy v\u1EBFt b\u1EA3o m\u1EADt \u0111\u01B0\u1EE3c gi\xE1m s\xE1t li\xEAn t\u1EE5c b\u1EDFi \u0111\u1ED9i ng\u0169 Platform Engineering & CS Operations."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Ch\u1EE7 s\u1EDF h\u1EEFu & Ki\u1EBFn tr\xFAc s\u01B0 H\u1EC7 th\u1ED1ng CRM \u0111\u1ECBnh h\xECnh s\u1EA3n ph\u1EA9m c\xF4ng ngh\u1EC7 x\u01B0\u01A1ng s\u1ED1ng cho to\xE0n kh\u1ED1i CSKH, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh h\xECnh t\u1EA7m nh\xECn 360", desc: "X\xE2y d\u1EF1ng Product Roadmap h\u1EE3p nh\u1EA5t 5 h\u1EC7 th\u1ED1ng r\u1EDDi r\u1EA1c v\u1EC1 m\u1ED9t n\u1EC1n t\u1EA3ng t\u1EADp trung duy nh\u1EA5t." },
        { role: "Thi\u1EBFt k\u1EBF tr\u1EA3i nghi\u1EC7m Agent", desc: "T\u1ED1i \u01B0u t\u1EEBng pixel giao di\u1EC7n Single View v\xE0 CTI Pop-up \u0111\u1EC3 ti\u1EBFt ki\u1EC7m t\u1EEBng gi\xE2y thao t\xE1c." },
        { role: "\u0110i\u1EC1u ph\u1ED1i t\xEDch h\u1EE3p Core", desc: "L\xE0m vi\u1EC7c v\u1EDBi Engineering & Core Banking \u0111\u1ECBnh ngh\u0129a h\u1EE3p \u0111\u1ED3ng API th\u1EDDi gian th\u1EF1c tin c\u1EADy." },
        { role: "Ki\u1EBFn tr\xFAc b\u1EA3o m\u1EADt RBAC", desc: "C\xE2n b\u1EB1ng gi\u1EEFa quy\u1EC1n tra c\u1EE9u gi\u1EA3i quy\u1EBFt nhanh v\xE0 k\u1EF7 lu\u1EADt Data Masking \u2013 Audit Log ch\u1EB7t ch\u1EBD." },
        { role: "Trao quy\u1EC1n Self-Tooling", desc: "Thi\u1EBFt k\u1EBF c\xE1c c\xF4ng c\u1EE5 tra c\u1EE9u an to\xE0n gi\xFAp CSKH gi\u1EA3m l\u1EC7 thu\u1ED9c v\xE0o b\u1ED9 ph\u1EADn IT." },
        { role: "D\u1EABn d\u1EAFt Pilot & Rollout", desc: "T\u1ED5 ch\u1EE9c th\u1EED nghi\u1EC7m th\u1EF1c t\u1EBF, hi\u1EC7u ch\u1EC9nh l\u1ED7i UX v\xE0 chuy\u1EC3n \u0111\u1ED5i an to\xE0n cho to\xE0n \u0111\u1ED9i ng\u0169." },
        { role: "\u0110o l\u01B0\u1EDDng ROI n\u1EC1n t\u1EA3ng", desc: "Ch\u1EE9ng minh hi\u1EC7u qu\u1EA3 gi\u1EA3m 40 gi\xE2y AHT v\xE0 t\u0103ng 30% n\u0103ng su\u1EA5t v\u1EDBi Ban Gi\xE1m \u0111\u1ED1c." }
      ]
    },
    expectedOutcomes: {
      intro: "N\u1EC1n t\u1EA3ng CRM 360 \u0111\u1ED9 t\u1EA1o ra b\u01B0\u1EDBc nh\u1EA3y v\u1ECDt v\u1EC1 n\u0103ng su\u1EA5t ph\u1EE5c v\u1EE5, b\u1EA3o m\u1EADt v\xE0 tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng \u1EDF quy m\xF4 h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "H\u1EE3p nh\u1EA5t d\u1EEF li\u1EC7u v\u1EADn h\xE0nh gi\u1EEFa tuy\u1EBFn \u0111\u1EA7u, tuy\u1EBFn sau, b\u1EA3o m\u1EADt v\xE0 \u0111\u1ED1i t\xE1c BPO tr\xEAn m\u1ED9t c\xF4ng c\u1EE5 chung." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Gi\u1EA3m 65% th\u1EDDi gian tra c\u1EE9u, r\xFAt 40 gi\xE2y AHT/cu\u1ED9c v\xE0 n\xE2ng +30% n\u0103ng su\u1EA5t x\u1EED l\xFD h\xE0ng ng\xE0y." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent b\u1EDBt c\u0103ng th\u1EB3ng t\xECm ki\u1EBFm tab c\u1EEDa s\u1ED5, nh\xE2n s\u1EF1 m\u1EDBi n\u1EAFm b\u1EAFt thao t\xE1c nhanh g\u1EA5p \u0111\xF4i." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Ki\u1EBFn tr\xFAc CRM 360 chu\u1EA9n API s\u1EB5n s\xE0ng ph\u1EE5c v\u1EE5 >5 tri\u1EC7u t\xE0i kho\u1EA3n v\xE0 m\u1EDF r\u1ED9ng AI/BI ph\xEDa tr\xEAn." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "V\u1EEBa nh\u1EA5c m\xE1y l\xE0 \u0111\u01B0\u1EE3c nh\u1EADn di\u1EC7n \u0111\xFAng ng\u1EEF c\u1EA3nh v\xE0 gi\u1EA3i quy\u1EBFt nhanh ch\xF3ng kh\xF4ng ph\u1EA3i ch\u1EDD tra c\u1EE9u." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m h\xE0ng ngh\xECn gi\u1EDD c\xF4ng m\u1ED7i th\xE1ng v\xE0 n\xE2ng chu\u1EA9n b\u1EA3o m\u1EADt d\u1EEF li\u1EC7u t\xE0i ch\xEDnh l\xEAn m\u1EE9c cao nh\u1EA5t." }
      ],
      outro: "N\u1EC1n t\u1EA3ng CRM 360 \u0111\u1ED9 tr\u1EDF th\xE0nh trung t\xE2m d\u1EEF li\u1EC7u s\u1ED1ng \u0111\xF3ng g\xF3p cho m\u1ECDi ho\u1EA1t \u0111\u1ED9ng ch\u0103m s\xF3c v\xE0 ph\xE2n t\xEDch kh\xE1ch h\xE0ng."
    },
    philosophy: {
      paragraphs: [
        "M\u1ED9t n\u1EC1n t\u1EA3ng CRM t\u1ED1t kh\xF4ng ph\u1EA3i l\xE0 n\u01A1i ch\u1EE9a th\u1EADt nhi\u1EC1u b\u1EA3ng d\u1EEF li\u1EC7u cho \u0111\u1EB9p m\u1EAFt k\u1EF9 thu\u1EADt, m\xE0 l\xE0 c\xF4ng c\u1EE5 gi\xFAp m\u1ED9t chuy\xEAn vi\xEAn tuy\u1EBFn \u0111\u1EA7u nh\xECn th\u1EA5y to\xE0n b\u1ED9 c\xE2u chuy\u1EC7n c\u1EE7a kh\xE1ch h\xE0ng ch\u1EC9 trong 3 gi\xE2y \u0111\u1EA7u ti\xEAn sau ti\u1EBFng chu\xF4ng reo.",
        "M\u1ED7i gi\xE2y r\xFAt ng\u1EAFn \u0111\u01B0\u1EE3c \u1EDF kh\xE2u t\xECm ki\u1EBFm th\xF4ng tin tr\xEAn m\xE0n h\xECnh l\xE0 m\u1ED9t gi\xE2y nh\xE2n vi\xEAn c\xF3 th\xEAm \u0111\u1EC3 l\u1EAFng nghe, tr\u1EA5n an v\xE0 th\u1EA5u hi\u1EC3u c\u1EA3m x\xFAc c\u1EE7a con ng\u01B0\u1EDDi \u1EDF \u0111\u1EA7u d\xE2y b\xEAn kia.",
        "Trong ng\xE0nh t\xE0i ch\xEDnh v\xE0 d\u1ECBch v\u1EE5 s\u1ED1 quy m\xF4 h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng, t\u1ED1c \u0111\u1ED9 ph\u1EE5c v\u1EE5 ph\u1EA3i lu\xF4n song h\xE0nh c\xF9ng k\u1EF7 lu\u1EADt b\u1EA3o m\u1EADt b\u1EA5t kh\u1EA3 x\xE2m ph\u1EA1m."
      ],
      coreMessage: "D\u1EEF li\u1EC7u t\u1EADp trung, th\u1EA5u hi\u1EC3u kh\xE1ch h\xE0ng, h\u1ED7 tr\u1EE3 t\u1EE9c th\xEC."
    }
  },
  p4_2: {
    subtitleEn: "Automated BI Analytics Pipeline & Real-Time Command Center Wallboard",
    tagline: "T\u1EF1 \u0111\u1ED9ng h\xF3a 100% b\xE1o c\xE1o \u2013 Wallboard th\u1EDDi gian th\u1EF1c \u2013 C\u1EA3nh b\xE1o s\u1EDBm SLA \u2013 Ti\u1EBFt ki\u1EC7m 15 gi\u1EDD qu\u1EA3n l\xFD/tu\u1EA7n.",
    overview: [
      "Ph\xE2n t\xEDch d\u1EEF li\u1EC7u v\xE0 x\xE2y d\u1EF1ng b\xE1o c\xE1o BI l\xE0 d\u1EF1 \xE1n s\u1ED1 h\xF3a to\xE0n b\u1ED9 \u0111\u01B0\u1EDDng \u1ED1ng b\xE1o c\xE1o v\u1EADn h\xE0nh c\u1EE7a kh\u1ED1i CSKH tr\xEAn n\u1EC1n t\u1EA3ng Power BI / Tableau v\xE0 x\xE2y d\u1EF1ng Trung t\xE2m Gi\xE1m s\xE1t Th\u1EDDi gian th\u1EF1c (Realtime Command Center Wallboard), x\xF3a b\u1ECF ho\xE0n to\xE0n quy tr\xECnh t\u1ED5ng h\u1EE3p file Excel th\u1EE7 c\xF4ng ch\u1EADm tr\u1EC5 v\xE0 d\u1EC5 sai s\xF3t.",
      "H\u1EC7 th\u1ED1ng h\u1EE3p nh\u1EA5t d\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng t\u1EEB T\u1ED5ng \u0111\xE0i Telephony, Livechat, CRM Ticket, H\u1EC7 th\u1ED1ng Ch\u1EA5m \u0111i\u1EC3m QA v\xE0 Kh\u1EA3o s\xE1t CSAT v\u1EC1 m\u1ED9t Kho d\u1EEF li\u1EC7u chu\u1EA9n h\xF3a (Data Warehouse), ph\u1EE5c v\u1EE5 hai t\u1EA7ng ra quy\u1EBFt \u0111\u1ECBnh: Gi\xE1m s\xE1t \u0111i\u1EC1u ph\u1ED1i ca tr\u1EF1c theo ph\xFAt cho Team Leader/WFM v\xE0 B\xE1o c\xE1o Chi\u1EBFn l\u01B0\u1EE3c \u2013 Chi ph\xED cho Ban Gi\xE1m \u0111\u1ED1c C-Level.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m H\u1EC7 th\u1ED1ng Ph\xE2n t\xEDch & B\xE1o c\xE1o BI, tr\u1ECDng t\xE2m l\xE0 thi\u1EBFt k\u1EBF m\xF4 h\xECnh d\u1EEF li\u1EC7u s\u1EA1ch m\u1ED9t ngu\u1ED3n s\u1EF1 th\u1EADt (Single Source of Truth), thi\u1EBFt l\u1EADp c\xE1c ng\u01B0\u1EE1ng c\u1EA3nh b\xE1o \u0111\u1ECF t\u1EE9c th\xEC khi c\xF3 d\u1EA5u hi\u1EC7u vi ph\u1EA1m SLA v\xE0 ti\u1EBFt ki\u1EC7m tr\u1EF1c ti\u1EBFp 15 gi\u1EDD l\xE0m b\xE1o c\xE1o th\u1EE7 c\xF4ng m\u1ED7i tu\u1EA7n cho c\u1EA5p qu\u1EA3n l\xFD."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi t\u1EF1 \u0111\u1ED9ng h\xF3a \u0111\u01B0\u1EDDng \u1ED1ng d\u1EEF li\u1EC7u BI t\u1EADp trung, c\xF4ng t\xE1c \u0111i\u1EC1u h\xE0nh b\u1EB1ng s\u1ED1 li\u1EC7u t\u1EA1i kh\u1ED1i d\u1ECBch v\u1EE5 \u0111\u1ED1i m\u1EB7t v\u1EDBi 7 v\u1EA5n \u0111\u1EC1 l\u1EDBn:",
      challenges: [
        "Qu\u1EA3n l\xFD ca v\xE0 chuy\xEAn vi\xEAn ph\xE2n t\xEDch m\u1EA5t 12\u201315 gi\u1EDD m\u1ED7i tu\u1EA7n \u0111\u1EC3 t\u1EA3i h\xE0ng ch\u1EE5c file CSV t\u1EEB t\u1ED5ng \u0111\xE0i, livechat, CRM v\u1EC1 gh\xE9p n\u1ED1i th\u1EE7 c\xF4ng b\u1EB1ng Excel.",
        'M\u1ED7i ph\xF2ng ban t\u1EF1 t\xEDnh s\u1ED1 theo file ri\xEAng d\u1EABn \u0111\u1EBFn t\xECnh tr\u1EA1ng "v\xEAnh s\u1ED1" gi\u1EEFa b\xE1o c\xE1o c\u1EE7a CSKH, BPO v\xE0 T\xE0i ch\xEDnh trong c\xE1c bu\u1ED5i h\u1ECDp.',
        'B\xE1o c\xE1o g\u1EEDi l\xEAn Ban Gi\xE1m \u0111\u1ED1c th\u01B0\u1EDDng tr\u1EC5 3\u20137 ng\xE0y sau khi tu\u1EA7n/th\xE1ng k\u1EBFt th\xFAc \u2014 ch\u1EC9 \u0111\u1EC3 "nh\xECn l\u1EA1i qu\xE1 kh\u1EE9" ch\u1EE9 kh\xF4ng k\u1ECBp can thi\u1EC7p khi s\u1EF1 c\u1ED1 \u0111ang x\u1EA3y ra.',
        "Qu\u1EA3n l\xFD s\xE0n kh\xF4ng c\xF3 m\xE0n h\xECnh Wallboard c\u1EADp nh\u1EADt t\u1EEBng ph\xFAt \u0111\u1EC3 bi\u1EBFt h\xE0ng \u0111\u1EE3i n\xE0o \u0111ang ngh\u1EBDn hay Agent n\xE0o \u0111ang b\u1ECB k\u1EB9t cu\u1ED9c g\u1ECDi qu\xE1 l\xE2u.",
        "C\xE1c file Excel l\u1EDBn h\xE0ng tr\u0103m ngh\xECn d\xF2ng th\u01B0\u1EDDng xuy\xEAn b\u1ECB treo m\xE1y, l\u1ED7i c\xF4ng th\u1EE9c VLOOKUP ho\u1EB7c sai l\u1EC7ch khi copy-paste.",
        "D\u1EEF li\u1EC7u ch\u1EC9 d\u1EEBng \u1EDF m\u1EE9c th\u1ED1ng k\xEA s\u1ED1 l\u01B0\u1EE3ng th\xF4 (Descriptive), ch\u01B0a ph\xE2n t\xEDch s\xE2u nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5, d\u1EF1 b\xE1o t\u1EA3i gi\u1EDD cao \u0111i\u1EC3m hay chi ph\xED tr\xEAn t\u1EEBng t\u01B0\u01A1ng t\xE1c.",
        "Kh\xF4ng c\xF3 t\xEDnh n\u0103ng t\u1EF1 \u0111\u1ED9ng g\u1EEDi b\xE1o c\xE1o nhanh \u0111\u1EA7u ng\xE0y qua Email/Slack/Teams cho c\xE1c c\u1EA5p qu\u1EA3n l\xFD b\u1EADn r\u1ED9n."
      ],
      challengeTitles: [
        "T\u1ED1n 15h gh\xE9p Excel",
        "V\xEAnh s\u1ED1 \u0111a ngu\u1ED3n",
        "B\xE1o c\xE1o tr\u1EC5 7 ng\xE0y",
        "Thi\u1EBFu Wallboard ca",
        "R\u1EE7i ro l\u1ED7i c\xF4ng th\u1EE9c",
        "M\xF9 ph\xE2n t\xEDch s\xE2u",
        "Thi\u1EBFu tin b\xE1o t\u1EF1 \u0111\u1ED9ng"
      ],
      conclusion: "C\u1EA7n x\xE2y d\u1EF1ng \u0111\u01B0\u1EDDng \u1ED1ng d\u1EEF li\u1EC7u ETL t\u1EF1 \u0111\u1ED9ng v\u1EC1 m\u1ED9t Kho d\u1EEF li\u1EC7u chu\u1EA9n (Single Source of Truth), k\u1EBFt h\u1EE3p Power BI Executive Dashboard v\xE0 Realtime Command Center Wallboard."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu t\u1EF1 \u0111\u1ED9ng & tin c\u1EADy",
        items: [
          "T\u1EF1 \u0111\u1ED9ng h\xF3a 100% quy tr\xECnh thu th\u1EADp, l\xE0m s\u1EA1ch v\xE0 t\u1ED5ng h\u1EE3p d\u1EEF li\u1EC7u t\u1EEB T\u1ED5ng \u0111\xE0i, Chat, CRM, QA v\xE0 VoC.",
          "X\xF3a b\u1ECF ho\xE0n to\xE0n c\xF4ng \u0111o\u1EA1n l\xE0m b\xE1o c\xE1o Excel th\u1EE7 c\xF4ng h\u1EB1ng ng\xE0y/tu\u1EA7n, ti\u1EBFt ki\u1EC7m \u2265 15 gi\u1EDD/tu\u1EA7n cho c\u1EA5p qu\u1EA3n l\xFD.",
          "Thi\u1EBFt l\u1EADp Kho d\u1EEF li\u1EC7u chu\u1EA9n h\xF3a b\u1EA3o \u0111\u1EA3m 100% ph\xF2ng ban d\xF9ng chung m\u1ED9t ngu\u1ED3n s\u1ED1 li\u1EC7u kh\u1EDBp 99.99%."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu gi\xE1m s\xE1t th\u1EDDi gian th\u1EF1c",
        items: [
          "Tri\u1EC3n khai m\xE0n h\xECnh Realtime Command Center Wallboard hi\u1EC3n th\u1ECB tr\u1EA1ng th\xE1i h\xE0ng \u0111\u1EE3i, SLA v\xE0 n\u0103ng l\u1EF1c tr\u1EF1c ca v\u1EDBi \u0111\u1ED9 tr\u1EC5 < 1\u20135 ph\xFAt.",
          "Thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng c\u1EA3nh b\xE1o th\xF4ng minh (Smart Alerting) t\u1EF1 \u0111\u1ED9ng b\u1EAFn tin nh\u1EAFn Teams/Slack khi SLA gi\u1EA3m, cu\u1ED9c g\u1ECDi nh\u1EE1 t\u0103ng ho\u1EB7c Backlog ph\xECnh to.",
          "H\u1ED7 tr\u1EE3 b\u1ED9 ph\u1EADn WFM theo d\xF5i \u0111\u1ED9 tu\xE2n th\u1EE7 l\u1ECBch tr\u1EF1c (Schedule Adherence) v\xE0 d\u1EF1 b\xE1o l\u01B0u l\u01B0\u1EE3ng theo khung 30 ph\xFAt."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ph\xE2n t\xEDch \u0111i\u1EC1u h\xE0nh C-Level",
        items: [
          "X\xE2y d\u1EF1ng B\u1ED9 Executive BI Dashboard tr\u1EF1c quan h\xF3a hi\u1EC7u qu\u1EA3 chi ph\xED (Cost-per-Contact), CSAT/NPS v\xE0 ROI c\xE1c s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn.",
          "Cung c\u1EA5p kh\u1EA3 n\u0103ng khoan s\xE2u d\u1EEF li\u1EC7u (Drill-down) t\u1EEB b\u1EE9c tranh t\u1ED5ng th\u1EC3 c\xF4ng ty xu\u1ED1ng t\u1EEBng k\xEAnh, nh\xF3m, \u0111\u1ED1i t\xE1c BPO v\xE0 nguy\xEAn nh\xE2n l\u1ED7i.",
          "T\xEDch h\u1EE3p d\u1EF1 b\xE1o xu h\u01B0\u1EDBng t\u1EA3i theo m\xF9a v\u1EE5 gi\xFAp ho\u1EA1ch \u0111\u1ECBnh \u0111\u1ECBnh bi\xEAn nh\xE2n s\u1EF1 ch\xEDnh x\xE1c tr\u01B0\u1EDBc 1\u20133 th\xE1ng."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Chu\u1EA9n h\xF3a T\u1EEB \u0111i\u1EC3n D\u1EEF li\u1EC7u & Ki\u1EBFn tr\xFAc ETL h\u1EE3p nh\u1EA5t",
        intro: "X\xE2y d\u1EF1ng n\u1EC1n m\xF3ng d\u1EEF li\u1EC7u s\u1EA1ch \u0111\u1EC3 m\u1ECDi bi\u1EC3u \u0111\u1ED3 ph\xEDa tr\xEAn lu\xF4n ch\xEDnh x\xE1c v\xE0 \u0111\u1ED3ng nh\u1EA5t \u0111\u1ECBnh ngh\u0129a.",
        tasks: [
          "L\u1EADp T\u1EEB \u0111i\u1EC3n D\u1EEF li\u1EC7u CSKH (Data Dictionary) kh\xF3a ch\u1EB7t c\xF4ng th\u1EE9c cho 45+ ch\u1EC9 s\u1ED1 c\u1ED1t l\xF5i (Service Level, ASA, Abandon Rate, AHT, FCR, Utilization, Adherence, Cost-per-Contact).",
          "Ph\u1ED1i h\u1EE3p Data Engineering thi\u1EBFt l\u1EADp \u0111\u01B0\u1EDDng \u1ED1ng ETL/ELT t\u1EF1 \u0111\u1ED9ng h\xFAt d\u1EEF li\u1EC7u th\xF4 qua API/Webhook t\u1EEB h\u1EC7 th\u1ED1ng Telephony, Omnichannel Chat, CRM, QA v\xE0 Survey.",
          "X\xE2y d\u1EF1ng t\u1EA7ng d\u1EEF li\u1EC7u chu\u1EA9n h\xF3a (Data Mart / Star Schema) \u0111\u1ED3ng b\u1ED9 \u0111\u1ECBnh d\u1EA1ng m\xFAi gi\u1EDD, m\xE3 nh\xE2n vi\xEAn, m\xE3 ca tr\u1EF1c v\xE0 c\xE2y ph\xE2n lo\u1EA1i ticket.",
          "Thi\u1EBFt l\u1EADp ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng d\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng (Data Quality Checks) c\u1EA3nh b\xE1o ngay n\u1EBFu c\xF3 lu\u1ED3ng API b\u1ECB \u0111\u1EE9t ho\u1EB7c thi\u1EBFu d\u1EEF li\u1EC7u.",
          "Lo\u1EA1i b\u1ECF c\xE1c t\u01B0\u01A1ng t\xE1c r\xE1c/test n\u1ED9i b\u1ED9 \u0111\u1EC3 gi\u1EEF nguy\xEAn \u0111\u1ED9 tinh khi\u1EBFt c\u1EE7a s\u1ED1 li\u1EC7u v\u1EADn h\xE0nh."
        ],
        deliverable: "T\u1EEB \u0111i\u1EC3n D\u1EEF li\u1EC7u 45+ Ch\u1EC9 s\u1ED1 v\xE0 \u0110\u01B0\u1EDDng \u1ED1ng ETL T\u1EF1 \u0111\u1ED9ng v\u1EC1 Kho D\u1EEF li\u1EC7u CS Data Mart."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "X\xE2y d\u1EF1ng Realtime Command Center Wallboard \u0111i\u1EC1u ph\u1ED1i s\xE0n tr\u1EF1c",
        intro: "Bi\u1EBFn m\xE0n h\xECnh l\u1EDBn t\u1EA1i ph\xF2ng v\u1EADn h\xE0nh th\xE0nh radar tr\u1EF1c quan gi\xFAp Qu\u1EA3n l\xFD ca ra quy\u1EBFt \u0111\u1ECBnh trong t\xEDch t\u1EAFc.",
        tasks: [
          "Thi\u1EBFt k\u1EBF m\xE0n h\xECnh Wallboard c\u1EADp nh\u1EADt t\u1EEBng ph\xFAt hi\u1EC3n th\u1ECB: S\u1ED1 kh\xE1ch \u0111ang ch\u1EDD, Th\u1EDDi gian ch\u1EDD l\xE2u nh\u1EA5t, S\u1ED1 Agent Online/Ready/Talking/ACW, SLA hi\u1EC7n t\u1EA1i c\u1EE7a ng\xE0y.",
          "T\xF4 m\xE0u c\u1EA3nh b\xE1o ng\u01B0\u1EE1ng (Traffic Light Thresholds): Xanh (An to\xE0n), V\xE0ng (Chu\u1EA9n b\u1ECB ngh\u1EBDn), \u0110\u1ECF nh\u1EA5p nh\xE1y (Vi ph\u1EA1m SLA c\u1EA7n \u1EE9ng c\u1EE9u).",
          "T\xEDch h\u1EE3p danh s\xE1ch cu\u1ED9c g\u1ECDi/chat \u0111ang x\u1EED l\xFD k\xE9o d\xE0i b\u1EA5t th\u01B0\u1EDDng (>10 ph\xFAt) \u0111\u1EC3 Team Leader k\u1ECBp th\u1EDDi h\u1ED7 tr\u1EE3 ho\u1EB7c nghe nh\u1EAFc tho\u1EA1i.",
          "C\u1EA5u h\xECnh Bot c\u1EA3nh b\xE1o t\u1EF1 \u0111\u1ED9ng g\u1EEDi tin nh\u1EAFn v\xE0o k\xEAnh tr\u1EF1c ca ngay khi SLA t\u1EE5t xu\u1ED1ng d\u01B0\u1EDBi 85% trong 15 ph\xFAt li\xEAn ti\u1EBFp.",
          "Cho ph\xE9p gi\xE1m s\xE1t vi\xEAn chuy\u1EC3n nhanh g\xF3c nh\xECn theo t\u1EEBng k\xEAnh Call, Chat, Social ho\u1EB7c t\u1EEBng site \u0111\u1ED1i t\xE1c BPO."
        ],
        note: "Wallboard \u0111\u01B0\u1EE3c t\u1ED1i \u01B0u hi\u1EC3n th\u1ECB c\u1EA3 tr\xEAn m\xE0n h\xECnh TV l\u1EDBn t\u1EA1i s\xE0n v\u1EADn h\xE0nh l\u1EABn giao di\u1EC7n Web/Mobile cho qu\u1EA3n l\xFD tr\u1EF1c t\u1EEB xa.",
        deliverable: "M\xE0n h\xECnh Realtime Command Center Wallboard v\xE0 H\u1EC7 th\u1ED1ng Smart Alerting t\u1EF1 \u0111\u1ED9ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Thi\u1EBFt k\u1EBF B\u1ED9 B\xE1o c\xE1o \u0110i\u1EC1u h\xE0nh V\u1EADn h\xE0nh Daily/Weekly (Operations BI)",
        intro: "Cung c\u1EA5p b\u1EE9c tranh to\xE0n di\u1EC7n gi\xFAp Operations Manager v\xE0 WFM qu\u1EA3n tr\u1ECB hi\u1EC7u su\u1EA5t t\u1EEBng ng\xE0y v\xE0 t\u1EEBng khung gi\u1EDD.",
        tasks: [
          "X\xE2y d\u1EF1ng 5 trang b\xE1o c\xE1o chuy\xEAn s\xE2u tr\xEAn Power BI/Tableau: (1) T\u1ED5ng quan \u0110a k\xEAnh, (2) Hi\u1EC7u su\u1EA5t Ca k\xEDp & WFM Adherence, (3) Ch\u1EA5t l\u01B0\u1EE3ng QA & FCR, (4) Ph\xE2n t\xEDch Nguy\xEAn nh\xE2n Ticket & Backlog, (5) Hi\u1EC7u su\u1EA5t C\xE1 nh\xE2n & BPO.",
          "Thi\u1EBFt k\u1EBF bi\u1EC3u \u0111\u1ED3 nhi\u1EC7t theo khung gi\u1EDD (Interval Heatmap) \u0111\u1EC3 nh\xECn r\xF5 gi\u1EDD n\xE0o \u0111ang thi\u1EBFu ng\u01B0\u1EDDi hay d\u01B0 ng\u01B0\u1EDDi nh\u1EB1m x\u1EBFp l\u1EA1i ca tr\u1EF1c.",
          "Cung c\u1EA5p t\xEDnh n\u0103ng l\u1ECDc ch\xE9o linh ho\u1EA1t (Slice & Dice) theo t\u1EEBng ng\xE0y, lo\u1EA1i y\xEAu c\u1EA7u, ph\xE2n kh\xFAc kh\xE1ch h\xE0ng v\xE0 th\xE2m ni\xEAn nh\xE2n vi\xEAn.",
          "Thi\u1EBFt l\u1EADp l\u1ECBch t\u1EF1 \u0111\u1ED9ng xu\u1EA5t b\u1EA3n tin t\xF3m t\u1EAFt hi\u1EC7u su\u1EA5t (Morning Digest) g\u1EEDi Email/Teams v\xE0o 8h00 s\xE1ng h\xE0ng ng\xE0y.",
          "So s\xE1nh t\u1EF1 \u0111\u1ED9ng hi\u1EC7u su\u1EA5t tu\u1EA7n n\xE0y v\u1EDBi tu\u1EA7n tr\u01B0\u1EDBc (WoW) v\xE0 th\xE1ng tr\u01B0\u1EDBc (MoM) \u0111\u1EC3 nh\u1EADn di\u1EC7n xu h\u01B0\u1EDBng s\u1EDBm."
        ],
        deliverable: "B\u1ED9 5 Trang Power BI Operations Dashboard v\xE0 B\u1EA3n tin T\u1EF1 \u0111\u1ED9ng S\xE1ng h\xE0ng ng\xE0y."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Thi\u1EBFt k\u1EBF B\xE1o c\xE1o Chi\u1EBFn l\u01B0\u1EE3c & T\xE0i ch\xEDnh cho C-Level (Executive BI)",
        intro: "N\xF3i chuy\u1EC7n v\u1EDBi Ban Gi\xE1m \u0111\u1ED1c b\u1EB1ng ng\xF4n ng\u1EEF hi\u1EC7u qu\u1EA3 kinh doanh, chi ph\xED ph\u1EE5c v\u1EE5 v\xE0 gi\xE1 tr\u1ECB kh\xE1ch h\xE0ng.",
        tasks: [
          "Thi\u1EBFt k\u1EBF trang Executive Summary c\xF4 \u0111\u1ECDng 1 m\xE0n h\xECnh cho CEO/COO/CFO xem nhanh trong 2 ph\xFAt h\xE0ng tu\u1EA7n.",
          "Hi\u1EC3n th\u1ECB r\xF5 xu h\u01B0\u1EDBng Contact Rate (s\u1ED1 li\xEAn h\u1EC7 tr\xEAn 1,000 giao d\u1ECBch), Chi ph\xED tr\xEAn m\u1ED7i t\u01B0\u01A1ng t\xE1c (Cost-per-Contact) v\xE0 Ng\xE2n s\xE1ch so v\u1EDBi K\u1EBF ho\u1EA1ch.",
          "Li\xEAn k\u1EBFt tr\u1EF1c quan t\xE1c \u0111\u1ED9ng c\u1EE7a c\xE1c d\u1EF1 \xE1n c\xF4ng ngh\u1EC7 (Bot Deflection, Help Center, CRM) l\xEAn s\u1ED1 l\u01B0\u1EE3ng nh\xE2n s\u1EF1 ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c.",
          "Ph\xE2n t\xEDch \u0111\xF3ng g\xF3p c\u1EE7a CSKH v\xE0o t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n kh\xE1ch h\xE0ng v\xE0 \u0111i\u1EC3m h\xE0i l\xF2ng NPS/CSAT to\xE0n c\xF4ng ty.",
          "Thi\u1EBFt k\u1EBF giao di\u1EC7n th\xE2n thi\u1EC7n xem m\u01B0\u1EE3t tr\xEAn iPad/\u0110i\u1EC7n tho\u1EA1i k\xE8m ch\xFA gi\u1EA3i xu h\u01B0\u1EDBng t\u1EF1 \u0111\u1ED9ng."
        ],
        deliverable: "Executive BI Dashboard cho Ban Gi\xE1m \u0111\u1ED1c theo d\xF5i Chi ph\xED, Tr\u1EA3i nghi\u1EC7m v\xE0 ROI."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ph\xE2n t\xEDch d\u1EF1 b\xE1o t\u1EA3i (Forecasting) & t\u1ED1i \u01B0u h\xF3a ca tr\u1EF1c WFM",
        intro: "D\xF9ng d\u1EEF li\u1EC7u l\u1ECBch s\u1EED \u0111\u1EC3 nh\xECn tr\u01B0\u1EDBc t\u01B0\u01A1ng lai, x\u1EBFp \u0111\xFAng s\u1ED1 ng\u01B0\u1EDDi v\xE0o \u0111\xFAng khung gi\u1EDD cao \u0111i\u1EC3m.",
        tasks: [
          "X\xE2y d\u1EF1ng m\xF4 h\xECnh ph\xE2n t\xEDch chu\u1ED7i th\u1EDDi gian d\u1EF1 b\xE1o l\u01B0u l\u01B0\u1EE3ng Call/Chat theo t\u1EEBng khung 30 ph\xFAt d\u1EF1a tr\xEAn d\u1EEF li\u1EC7u l\u1ECBch s\u1EED, ng\xE0y l\u01B0\u01A1ng, chi\u1EBFn d\u1ECBch Marketing.",
          "So s\xE1nh \u0111\u1ED9 l\u1EC7ch gi\u1EEFa D\u1EF1 b\xE1o v\xE0 Th\u1EF1c t\u1EBF (Forecast Accuracy) h\xE0ng tu\u1EA7n \u0111\u1EC3 li\xEAn t\u1EE5c tinh ch\u1EC9nh tham s\u1ED1 d\u1EF1 b\xE1o.",
          "T\u1EF1 \u0111\u1ED9ng t\xEDnh to\xE1n s\u1ED1 l\u01B0\u1EE3ng Agent c\u1EA7n thi\u1EBFt theo c\xF4ng th\u1EE9c Erlang-C/Erlang-A nh\u1EB1m \u0111\u1EA1t m\u1EE5c ti\xEAu SLA v\u1EDBi chi ph\xED th\u1EA5p nh\u1EA5t.",
          "\u0110o l\u01B0\u1EDDng t\u1EF7 l\u1EC7 nh\xE2n vi\xEAn tu\xE2n th\u1EE7 \u0111\xFAng l\u1ECBch ph\xE2n ca (Schedule Adherence) v\xE0 th\u1EDDi gian x\u1EED l\xFD sau cu\u1ED9c g\u1ECDi (ACW).",
          "H\u1ED7 tr\u1EE3 ho\u1EA1ch \u0111\u1ECBnh ng\xE2n s\xE1ch tuy\u1EC3n d\u1EE5ng nh\xE2n s\u1EF1 tr\u01B0\u1EDBc 3 th\xE1ng cho c\xE1c m\xF9a l\u1EC5 h\u1ED9i cu\u1ED1i n\u0103m."
        ],
        deliverable: "C\xF4ng c\u1EE5 D\u1EF1 b\xE1o T\u1EA3i Erlang-C v\xE0 Dashboard Ho\u1EA1ch \u0111\u1ECBnh Ngu\u1ED3n l\u1EF1c WFM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Ki\u1EC3m th\u1EED \u0111\u1ED1i so\xE1t ch\xE9o 100% & \u0111\xE0o t\u1EA1o v\u0103n h\xF3a \u0111\u1ECDc d\u1EEF li\u1EC7u",
        intro: "B\u1EA3o \u0111\u1EA3m s\u1ED1 li\u1EC7u m\u1EDBi \u0111\xE1ng tin c\u1EADy tuy\u1EC7t \u0111\u1ED1i v\xE0 m\u1ECDi c\u1EA5p qu\u1EA3n l\xFD \u0111\u1EC1u bi\u1EBFt c\xE1ch khai th\xE1c \u0111\u1EC3 h\xE0nh \u0111\u1ED9ng.",
        tasks: [
          "Ch\u1EA1y \u0111\u1ED1i so\xE1t song song 14 ng\xE0y gi\u1EEFa Dashboard BI t\u1EF1 \u0111\u1ED9ng v\xE0 b\xE1o c\xE1o ki\u1EC3m \u0111\u1EBFm th\u1EE7 c\xF4ng t\u1EEBng d\xF2ng log \u0111\u1EC3 \u0111\u1EA1t \u0111\u1ED9 kh\u1EDBp 99.99%.",
          'T\u1ED5 ch\u1EE9c t\u1EADp hu\u1EA5n "Data-Driven Leadership" h\u01B0\u1EDBng d\u1EABn Team Leader, QA v\xE0 Supervisor c\xE1ch t\u1EF1 l\u1ECDc d\u1EEF li\u1EC7u t\xECm nguy\xEAn nh\xE2n g\u1ED1c thay v\xEC ch\u1EC9 nh\xECn s\u1ED1 t\u1ED5ng.',
          "X\xE2y d\u1EF1ng h\u01B0\u1EDBng d\u1EABn s\u1EED d\u1EE5ng Dashboard ng\u1EAFn g\u1ECDn ngay c\u1EA1nh t\u1EEBng bi\u1EC3u \u0111\u1ED3 (Info Tooltips) gi\u1EA3i th\xEDch c\xF4ng th\u1EE9c v\xE0 c\xE1ch \u0111\u1ECDc.",
          "Thu th\u1EADp ph\u1EA3n h\u1ED3i \u0111i\u1EC1u ch\u1EC9nh m\xE0u s\u1EAFc, t\xEAn g\u1ECDi v\xE0 b\u1ED5 sung c\xE1c g\xF3c nh\xECn c\u1EA7n thi\u1EBFt trong th\xE1ng \u0111\u1EA7u ra m\u1EAFt.",
          'Ch\xEDnh th\u1EE9c "khai t\u1EED" to\xE0n b\u1ED9 c\xE1c file b\xE1o c\xE1o Excel t\u1ED5ng h\u1EE3p th\u1EE7 c\xF4ng c\u0169.'
        ],
        deliverable: "Bi\xEAn b\u1EA3n \u0110\u1ED1i so\xE1t Chu\u1EA9n x\xE1c 99.99% v\xE0 Ch\u01B0\u01A1ng tr\xECnh T\u1EADp hu\u1EA5n Khai th\xE1c BI."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Qu\u1EA3n tr\u1ECB ph\xE2n quy\u1EC1n d\u1EEF li\u1EC7u & n\xE2ng c\u1EA5p ph\xE2n t\xEDch d\u1EF1 b\xE1o n\xE2ng cao",
        intro: 'M\u1EDF r\u1ED9ng s\u1EE9c m\u1EA1nh c\u1EE7a n\u1EC1n t\u1EA3ng BI t\u1EEB "b\xE1o c\xE1o c\xE1i g\xEC \u0111\xE3 x\u1EA3y ra" sang "d\u1EF1 b\xE1o \u0111i\u1EC1u s\u1EAFp x\u1EA3y ra".',
        tasks: [
          "\xC1p d\u1EE5ng ph\xE2n quy\u1EC1n c\u1EA5p d\xF2ng d\u1EEF li\u1EC7u (Row-Level Security) tr\xEAn Power BI: Team Lead ch\u1EC9 xem chi ti\u1EBFt nh\xE2n s\u1EF1 nh\xF3m m\xECnh, \u0111\u1ED1i t\xE1c BPO ch\u1EC9 xem d\u1EEF li\u1EC7u site m\xECnh.",
          "Ki\u1EC3m so\xE1t nh\u1EADt k\xFD s\u1EED d\u1EE5ng b\xE1o c\xE1o \u0111\u1EC3 d\u1ECDn b\u1ECF c\xE1c trang \xEDt ng\u01B0\u1EDDi xem v\xE0 n\xE2ng c\u1EA5p c\xE1c trang \u0111\u01B0\u1EE3c d\xF9ng nhi\u1EC1u nh\u1EA5t.",
          "T\xEDch h\u1EE3p th\xEAm l\u1EDBp d\u1EEF li\u1EC7u ph\xE2n t\xEDch nguy\xEAn nh\xE2n d\u1EF1 b\xE1o (Predictive Root-Cause) c\u1EA3nh b\xE1o s\u1EDBm nguy c\u01A1 t\u0103ng t\u1EA3i b\u1EA5t th\u01B0\u1EDDng t\u1EEB s\u1EA3n ph\u1EA9m m\u1EDBi.",
          "B\u1EA3o tr\xEC t\u1EF1 \u0111\u1ED9ng h\xF3a \u0111\u01B0\u1EDDng \u1ED1ng ETL khi h\u1EC7 th\u1ED1ng Telephony ho\u1EB7c CRM n\xE2ng c\u1EA5p phi\xEAn b\u1EA3n API.",
          "\u0110\u1ECBnh k\u1EF3 h\xE0ng qu\xFD c\u1EADp nh\u1EADt c\xE1c ch\u1EC9 ti\xEAu m\u1EE5c ti\xEAu m\u1EDBi tr\xEAn Dashboard theo OKR c\u1EE7a Ban Gi\xE1m \u0111\u1ED1c."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng B\u1EA3o m\u1EADt Row-Level Security tr\xEAn BI v\xE0 L\u1ED9 tr\xECnh N\xE2ng c\u1EA5p Predictive Analytics."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n tri\u1EC3n khai theo ph\u01B0\u01A1ng ph\xE1p Modern BI Architecture: Kh\xF3a chu\u1EA9n \u0111\u1ECBnh ngh\u0129a tr\u01B0\u1EDBc \u2013 T\u1EF1 \u0111\u1ED9ng h\xF3a \u0111\u01B0\u1EDDng \u1ED1ng ETL \u2013 Thi\u1EBFt k\u1EBF Dashboard theo h\xE0nh \u0111\u1ED9ng ra quy\u1EBFt \u0111\u1ECBnh.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "T\u1EEB \u0111i\u1EC3n & Thi\u1EBFt k\u1EBF S\u1ED1", desc: "Th\u1ED1ng nh\u1EA5t 45+ \u0111\u1ECBnh ngh\u0129a ch\u1EC9 s\u1ED1 v\xE0 b\u1EA3n thi\u1EBFt k\u1EBF b\xE1o c\xE1o cho t\u1EEBng c\u1EA5p." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "X\xE2y d\u1EF1ng ETL & Data Mart", desc: "K\u1EBFt n\u1ED1i API t\u1EF1 \u0111\u1ED9ng t\u1EEB Call, Chat, CRM, QA v\u1EC1 Kho d\u1EEF li\u1EC7u t\u1EADp trung." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Wallboard & Power BI", desc: "Ph\xE1t tri\u1EC3n m\xE0n h\xECnh gi\xE1m s\xE1t realtime, Smart Alert v\xE0 Executive Dashboard." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "\u0110\u1ED1i so\xE1t & Chuy\u1EC3n giao", desc: "Ki\u1EC3m ch\u1EE9ng \u0111\u1ED9 kh\u1EDBp 99.99%, \u0111\xE0o t\u1EA1o qu\u1EA3n l\xFD \u0111\u1ECDc d\u1EEF li\u1EC7u v\xE0 b\u1ECF file Excel." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "D\u1EF1 b\xE1o & M\u1EDF r\u1ED9ng", desc: "T\xEDch h\u1EE3p Forecasting WFM, Row-Level Security v\xE0 b\u1EA3o tr\xEC li\xEAn t\u1EE5c." }
      ],
      outro: "M\u1ED7i bi\u1EC3u \u0111\u1ED3 tr\xEAn Dashboard \u0111\u1EC1u ph\u1EA3i g\u1EAFn v\u1EDBi m\u1ED9t c\xE2u h\u1ECFi \u0111i\u1EC1u h\xE0nh c\u1EE5 th\u1EC3 v\xE0 m\u1ED9t h\xE0nh \u0111\u1ED9ng can thi\u1EC7p t\u01B0\u01A1ng \u1EE9ng."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 h\u1EC7 th\u1ED1ng BI & Wallboard \u0111\u01B0\u1EE3c ch\u1EE9ng minh qua m\u1EE9c \u0111\u1ED9 t\u1EF1 \u0111\u1ED9ng h\xF3a, th\u1EDDi gian ti\u1EBFt ki\u1EC7m v\xE0 t\u1ED1c \u0111\u1ED9 ph\u1EA3n \u1EE9ng v\u1EADn h\xE0nh.",
      table: [
        { category: "T\u1EF7 l\u1EC7 T\u1EF1 \u0111\u1ED9ng H\xF3a B\xE1o c\xE1o", indicators: "100% b\xE1o c\xE1o v\u1EADn h\xE0nh & \u0111i\u1EC1u h\xE0nh ch\u1EA1y t\u1EF1 \u0111\u1ED9ng, 0 file Excel th\u1EE7 c\xF4ng" },
        { category: "Ti\u1EBFt ki\u1EC7m Th\u1EDDi gian Qu\u1EA3n l\xFD", indicators: "Ti\u1EBFt ki\u1EC7m tr\u1EF1c ti\u1EBFp 15 gi\u1EDD/tu\u1EA7n cho \u0111\u1ED9i ng\u0169 Qu\u1EA3n l\xFD & Team Lead" },
        { category: "\u0110\u1ED9 tr\u1EC5 D\u1EEF li\u1EC7u Gi\xE1m s\xE1t", indicators: "< 1\u20135 ph\xFAt tr\xEAn Command Center Wallboard th\u1EDDi gian th\u1EF1c" },
        { category: "\u0110\u1ED9 ch\xEDnh x\xE1c S\u1ED1 li\u1EC7u", indicators: "99.99% kh\u1EDBp ho\xE0n to\xE0n gi\u1EEFa c\xE1c ph\xF2ng ban qua Single Source of Truth" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\xE1t hi\u1EC7n Tr\u01B0\u1EE3t SLA", indicators: "C\u1EA3nh b\xE1o t\u1EE9c th\xEC qua Teams/Slack thay v\xEC ch\u1EDD h\u1EBFt tu\u1EA7n m\u1EDBi bi\u1EBFt" },
        { category: "\u0110\u1ED9 ch\xEDnh x\xE1c D\u1EF1 b\xE1o WFM", indicators: "Sai s\u1ED1 d\u1EF1 b\xE1o l\u01B0u l\u01B0\u1EE3ng theo tu\u1EA7n gi\u1EA3m xu\u1ED1ng < 5\u20137%" },
        { category: "M\u1EE9c \u0111\u1ED9 Khai th\xE1c H\xE0ng ng\xE0y", indicators: "100% c\u1EA5p qu\u1EA3n l\xFD s\u1EED d\u1EE5ng Dashboard BI l\xE0m c\xF4ng c\u1EE5 h\u1ECDp giao ban" }
      ],
      outro: "H\u1EC7 th\u1ED1ng ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng ETL t\u1EF1 \u0111\u1ED9ng gi\xE1m s\xE1t \u0111\u1ED9 t\u01B0\u01A1i m\u1EDBi v\xE0 \u0111\u1ED9 kh\u1EDBp d\u1EEF li\u1EC7u v\xE0o 6h00 s\xE1ng m\u1ED7i ng\xE0y."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m H\u1EC7 th\u1ED1ng Ph\xE2n t\xEDch & B\xE1o c\xE1o BI ki\u1EBFn t\u1EA1o h\u1EC7 th\u1EA7n kinh d\u1EEF li\u1EC7u cho to\xE0n kh\u1ED1i d\u1ECBch v\u1EE5, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh chu\u1EA9n ng\xF4n ng\u1EEF s\u1ED1", desc: "Ch\u1EE7 tr\xEC x\xE2y d\u1EF1ng T\u1EEB \u0111i\u1EC3n D\u1EEF li\u1EC7u 45+ ch\u1EC9 s\u1ED1 ch\u1EA5m d\u1EE9t tranh c\xE3i v\xEAnh s\u1ED1 gi\u1EEFa c\xE1c b\u1ED9 ph\u1EADn." },
        { role: "Ki\u1EBFn tr\xFAc \u0111\u01B0\u1EDDng \u1ED1ng", desc: "Ph\u1ED1i h\u1EE3p Data Engineering thi\u1EBFt l\u1EADp lu\u1ED3ng ETL h\u1EE3p nh\u1EA5t 5 ngu\u1ED3n d\u1EEF li\u1EC7u v\u1EC1 Data Mart." },
        { role: "Thi\u1EBFt k\u1EBF Wallboard ca", desc: "X\xE2y d\u1EF1ng trung t\xE2m radar th\u1EDDi gian th\u1EF1c gi\xFAp \u0111i\u1EC1u ph\u1ED1i vi\xEAn x\u1EED l\xFD ngh\u1EBDn t\u1EA3i t\u1EE9c th\xEC." },
        { role: "T\u1ED1i \u01B0u g\xF3c nh\xECn C-Level", desc: "Chuy\u1EC3n h\xF3a s\u1ED1 li\u1EC7u v\u1EADn h\xE0nh th\xE0nh b\xE1o c\xE1o Chi ph\xED \u2013 Tr\u1EA3i nghi\u1EC7m \u2013 ROI c\xF4 \u0111\u1ECDng cho l\xE3nh \u0111\u1EA1o." },
        { role: "\u1EE8ng d\u1EE5ng WFM Forecasting", desc: "\u0110\u01B0a d\u1EEF li\u1EC7u l\u1ECBch s\u1EED v\xE0o d\u1EF1 b\xE1o t\u1EA3i theo khung 30 ph\xFAt v\xE0 t\u1ED1i \u01B0u x\u1EBFp ca Erlang-C." },
        { role: "Ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng s\u1ED1", desc: "T\u1ED5 ch\u1EE9c \u0111\u1ED1i so\xE1t song song b\u1EA3o \u0111\u1EA3m \u0111\u1ED9 ch\xEDnh x\xE1c tuy\u1EC7t \u0111\u1ED1i tr\u01B0\u1EDBc khi b\u1ECF b\xE1o c\xE1o c\u0169." },
        { role: "X\xE2y v\u0103n h\xF3a d\u1EEF li\u1EC7u", desc: "Hu\u1EA5n luy\u1EC7n \u0111\u1ED9i ng\u0169 qu\u1EA3n l\xFD th\xF3i quen khoan s\xE2u t\xECm nguy\xEAn nh\xE2n g\u1ED1c tr\u01B0\u1EDBc khi ra quy\u1EBFt \u0111\u1ECBnh." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng BI & Command Center Wallboard mang l\u1EA1i s\u1EF1 minh b\u1EA1ch tuy\u1EC7t \u0111\u1ED1i v\xE0 n\u0103ng l\u1EF1c \u0111i\u1EC1u h\xE0nh ch\u1EE7 \u0111\u1ED9ng t\u1EEBng ph\xFAt:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "M\u1ECDi c\u1EA5p t\u1EEB C-Level \u0111\u1EBFn Team Lead d\xF9ng chung m\u1ED9t ngu\u1ED3n s\u1EF1 th\u1EADt, ch\u1EA5m d\u1EE9t b\xE1o c\xE1o c\u1EA3m t\xEDnh." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Ph\xE1t hi\u1EC7n v\xE0 \u0111i\u1EC1u ch\u1EC9nh ngh\u1EBDn t\u1EA3i theo th\u1EDDi gian th\u1EF1c tr\xEAn Wallboard, b\u1EA3o v\u1EC7 SLA \u1ED5n \u0111\u1ECBnh." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Gi\u1EA3i ph\xF3ng 15 gi\u1EDD/tu\u1EA7n cho qu\u1EA3n l\xFD kh\u1ECFi vi\u1EC7c gh\xE9p file Excel \u0111\u1EC3 t\u1EADp trung Coaching \u0111\u1ED9i ng\u0169." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "\u0110\u01B0\u1EDDng \u1ED1ng ETL & Power BI/Tableau s\u1EA1ch chu\u1EA9n h\xF3a, b\u1EA3o m\u1EADt Row-Level Security ch\u1EB7t ch\u1EBD." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "\xCDt b\u1ECB ch\u1EDD l\xE2u v\xE0o gi\u1EDD cao \u0111i\u1EC3m h\u01A1n nh\u1EDD d\u1EF1 b\xE1o WFM ch\xEDnh x\xE1c v\xE0 c\u1EA3nh b\xE1o ngh\u1EBDn k\u1ECBp th\u1EDDi." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ban l\xE3nh \u0111\u1EA1o ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD Cost-per-Contact v\xE0 nh\xECn r\xF5 ROI c\u1EE7a t\u1EEBng \u0111\u1ED3ng \u0111\u1EA7u t\u01B0 CSKH." }
      ],
      outro: "N\u1EC1n t\u1EA3ng BI Dashboard tr\u1EDF th\xE0nh b\u1EA3ng \u0111i\u1EC1u khi\u1EC3n \u0111i\u1EC1u h\xE0nh ti\xEAu chu\u1EA9n m\u1ED7i ng\xE0y c\u1EE7a to\xE0n kh\u1ED1i d\u1ECBch v\u1EE5."
    },
    philosophy: {
      paragraphs: [
        "B\xE1o c\xE1o t\u1ED5ng k\u1EBFt cu\u1ED1i th\xE1ng ch\u1EC9 gi\xFAp b\u1EA1n bi\u1EBFt tu\u1EA7n tr\u01B0\u1EDBc m\xECnh \u0111\xE3 thua \u1EDF \u0111\xE2u \u2014 c\xF2n m\u1ED9t m\xE0n h\xECnh gi\xE1m s\xE1t th\u1EDDi gian th\u1EF1c m\u1EDBi cho ph\xE9p b\u1EA1n thay \u0111\u1ED5i c\u1EE5c di\u1EC7n ngay trong ca tr\u1EF1c h\xF4m nay.",
        "Khi nh\u1EEFng ng\u01B0\u1EDDi qu\u1EA3n l\xFD gi\u1ECFi nh\u1EA5t ph\u1EA3i d\xE0nh 15 ti\u1EBFng m\u1ED7i tu\u1EA7n ch\u1EC9 \u0111\u1EC3 copy-paste Excel, doanh nghi\u1EC7p \u0111ang l\xE3ng ph\xED ch\u1EA5t x\xE1m l\xE3nh \u0111\u1EA1o v\xE0o c\xF4ng vi\u1EC7c c\u1EE7a m\xE1y m\xF3c. T\u1EF1 \u0111\u1ED9ng h\xF3a b\xE1o c\xE1o ch\xEDnh l\xE0 tr\u1EA3 l\u1EA1i th\u1EDDi gian cho vi\u1EC7c d\u1EABn d\u1EAFt con ng\u01B0\u1EDDi.",
        "D\u1EEF li\u1EC7u ch\u1EC9 th\u1EF1c s\u1EF1 c\xF3 linh h\u1ED3n khi n\xF3 minh b\u1EA1ch, d\u1EC5 hi\u1EC3u v\xE0 kh\u01A1i g\u1EE3i ngay \u0111\u01B0\u1EE3c h\xE0nh \u0111\u1ED9ng c\u1EA3i ti\u1EBFn \u0111\xFAng \u0111\u1EAFn."
      ],
      coreMessage: "S\u1ED1 li\u1EC7u minh b\u1EA1ch, quy\u1EBFt \u0111\u1ECBnh t\u1EE9c th\xEC, v\u1EADn h\xE0nh ch\u1EE7 \u0111\u1ED9ng."
    }
  },
  p2_3: {
    subtitleEn: "RPA Process Automation & 1-Click Agent Macro Operations",
    tagline: "Robot RPA x\u1EED l\xFD l\u1EB7p \u2013 R\xFAt ng\u1EAFn ho\xE0n ti\u1EC1n 48h xu\u1ED1ng 90s \u2013 Gi\u1EA3m 50% sai s\xF3t \u2013 Gi\u1EA3i ph\xF3ng t\u01B0 duy Agent.",
    overview: [
      "T\u1EF1 \u0111\u1ED9ng h\xF3a quy tr\xECnh CSKH b\u1EB1ng c\xF4ng ngh\u1EC7 RPA l\xE0 d\u1EF1 \xE1n \u1EE9ng d\u1EE5ng Robot Ph\u1EA7n m\u1EC1m (Robotic Process Automation - UiPath) k\u1EBFt h\u1EE3p Macro 1-Click \u0111\u1EC3 thay th\u1EBF ho\xE0n to\xE0n con ng\u01B0\u1EDDi trong c\xE1c t\xE1c v\u1EE5 v\u0103n ph\xF2ng l\u1EB7p \u0111i l\u1EB7p l\u1EA1i c\xF3 t\u1EA7n su\u1EA5t cao nh\u01B0 \u0111\u1ED1i so\xE1t giao d\u1ECBch li\xEAn h\u1EC7 th\u1ED1ng, ho\xE0n ti\u1EC1n t\xE0i ch\xEDnh, c\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i v\xE0 ph\xE2n lo\u1EA1i ticket.",
      "Trong m\xF4i tr\u01B0\u1EDDng t\xE0i ch\xEDnh s\u1ED1 v\xE0 th\u01B0\u01A1ng m\u1EA1i \u0111i\u1EC7n t\u1EED, h\xE0ng ngh\xECn y\xEAu c\u1EA7u m\u1ED7i ng\xE0y \u0111\xF2i h\u1ECFi nh\xE2n vi\xEAn Back-office ph\u1EA3i ch\xE9p m\xE3 giao d\u1ECBch t\u1EEB CRM sang Core Banking, \u0111\u1ED1i chi\u1EBFu file sao k\xEA ng\xE2n h\xE0ng r\u1ED3i quay l\u1EA1i b\u1EA5m duy\u1EC7t tr\xEAn h\u1EC7 th\u1ED1ng k\u1EBF to\xE1n \u2014 v\u1EEBa ch\u1EADm ch\u1EA1p l\xEAn t\u1EDBi 48 gi\u1EDD v\u1EEBa d\u1EC5 g\xF5 nh\u1EA7m s\u1ED1 g\xE2y r\u1EE7i ro t\xE0i ch\xEDnh.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m T\u1EF1 \u0111\u1ED9ng h\xF3a Quy tr\xECnh, tr\u1ECDng t\xE2m l\xE0 ch\u1ECDn \u0111\xFAng c\xE1c quy tr\xECnh c\xF3 quy t\u1EAFc r\xF5 r\xE0ng (Rule-based) \u0111\u1EC3 Robot th\u1EF1c thi 24/7 kh\xF4ng sai s\xF3t, t\u1EF1 \u0111\u1ED9ng h\xF3a 70% thao t\xE1c l\u1EB7p, r\xFAt ng\u1EAFn th\u1EDDi gian ho\xE0n ti\u1EC1n t\u1EEB 48 gi\u1EDD xu\u1ED1ng c\xF2n 90 gi\xE2y v\xE0 gi\u1EA3m 50% sai s\xF3t con ng\u01B0\u1EDDi."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi \u0111\u01B0a Robot RPA v\xE0 Macro 1-Click v\xE0o s\xE0n v\u1EADn h\xE0nh Back-office v\xE0 Tuy\u1EBFn 1, b\u1ED9 ph\u1EADn x\u1EED l\xFD nghi\u1EC7p v\u1EE5 g\u1EB7p 7 \u0111i\u1EC3m ngh\u1EBDn n\u1EB7ng n\u1EC1:",
      challenges: [
        'Nh\xE2n vi\xEAn CSKH m\u1EA5t 50\u201360% th\u1EDDi gian l\xE0m vi\u1EC7c cho c\xE1c thao t\xE1c "con thoi" copy-paste d\u1EEF li\u1EC7u qua l\u1EA1i gi\u1EEFa CRM, Core Banking, c\u1ED5ng \u0111\u1ED1i so\xE1t v\xE0 file Excel.',
        "Quy tr\xECnh ho\xE0n ti\u1EC1n cho giao d\u1ECBch l\u1ED7i m\u1EA5t trung b\xECnh 24\u201348 gi\u1EDD ch\u1EDD nh\xE2n vi\xEAn ki\u1EC3m tra th\u1EE7 c\xF4ng t\u1EEBng b\u01B0\u1EDBc, khi\u1EBFn kh\xE1ch h\xE0ng g\u1ECDi t\u1ED5ng \u0111\xE0i h\u1ED1i th\xFAc li\xEAn t\u1EE5c.",
        "C\xE1c h\u1EC7 th\u1ED1ng Core k\u1EBF to\xE1n ho\u1EB7c \u0111\u1ED1i t\xE1c ng\xE2n h\xE0ng c\u0169 kh\xF4ng c\xF3 API m\u1EDF hi\u1EC7n \u0111\u1EA1i \u0111\u1EC3 t\xEDch h\u1EE3p tr\u1EF1c ti\u1EBFp nhanh ch\xF3ng.",
        "Sai s\xF3t do y\u1EBFu t\u1ED1 con ng\u01B0\u1EDDi (nh\u1EADp nh\u1EA7m s\u1ED1 ti\u1EC1n, ch\u1ECDn sai t\xE0i kho\u1EA3n ho\xE0n, qu\xEAn c\u1EADp nh\u1EADt tr\u1EA1ng th\xE1i \u0111\xF3ng ticket) g\xE2y th\u1EA5t tho\xE1t v\xE0 khi\u1EBFu n\u1EA1i k\xE9p.",
        "M\u1ED7i \u0111\u1EE3t Mega Sale ho\u1EB7c s\u1EF1 c\u1ED1 ng\xE2n h\xE0ng khi\u1EBFn l\u01B0\u1EE3ng h\u1ED3 s\u01A1 c\u1EA7n \u0111\u1ED1i so\xE1t t\u0103ng g\u1EA5p 5 l\u1EA7n, t\u1ED3n \u0111\u1ECDng backlog ch\u1EA5t \u0111\u1ED1ng d\xF9 nh\xE2n vi\xEAn t\u0103ng ca xuy\xEAn \u0111\xEAm.",
        "Agent b\u1ECB b\xF3 bu\u1ED9c v\xE0o c\xF4ng vi\u1EC7c nh\u1EADp li\u1EC7u c\u01A1 h\u1ECDc nh\xE0m ch\xE1n, kh\xF4ng c\xF2n th\u1EDDi gian v\xE0 t\xE2m tr\xED x\u1EED l\xFD c\xE1c ca t\u01B0 v\u1EA5n ph\u1EE9c t\u1EA1p c\u1EA7n s\u1EF1 th\u1EA5u c\u1EA3m.",
        "Chi ph\xED tuy\u1EC3n d\u1EE5ng th\xEAm nh\xE2n s\u1EF1 Back-office ph\xECnh to tuy\u1EBFn t\xEDnh theo t\u1ED1c \u0111\u1ED9 t\u0103ng tr\u01B0\u1EDFng s\u1ED1 l\u01B0\u1EE3ng giao d\u1ECBch."
      ],
      challengeTitles: [
        "Thao t\xE1c con thoi",
        "Ho\xE0n ti\u1EC1n ch\u1EADm 48h",
        "Core c\u0169 thi\u1EBFu API",
        "Sai s\xF3t nh\u1EADp li\u1EC7u tay",
        "Ng\u1EADp backlog cao \u0111i\u1EC3m",
        "L\xE3ng ph\xED ch\u1EA5t x\xE1m",
        "\u0110\u1ED9i chi ph\xED nh\xE2n s\u1EF1"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai gi\u1EA3i ph\xE1p Robot RPA (UiPath) x\u1EED l\xFD c\xE1c lu\u1ED3ng quy t\u1EAFc chu\u1EA9n xuy\xEAn h\u1EC7 th\u1ED1ng c\u0169 k\u1EBFt h\u1EE3p Macro 1-Click ngay tr\xEAn giao di\u1EC7n CRM cho Agent."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu t\u1EF1 \u0111\u1ED9ng h\xF3a thao t\xE1c",
        items: [
          "T\u1EF1 \u0111\u1ED9ng h\xF3a \u2265 70% c\xE1c t\xE1c v\u1EE5 th\u1EE7 c\xF4ng l\u1EB7p l\u1EA1i theo quy t\u1EAFc chu\u1EA9n (nh\u1EADp li\u1EC7u, \u0111\u1ED1i so\xE1t, tra c\u1EE9u tr\u1EA1ng th\xE1i, ph\xE2n lo\u1EA1i ticket).",
          "Tri\u1EC3n khai b\u1ED9 Macro thao t\xE1c 1-Click tr\u1EF1c ti\u1EBFp tr\xEAn m\xE0n h\xECnh Agent gi\xFAp gi\u1EA3m t\u1ED1i thi\u1EC3u 50% s\u1ED1 l\u1EA7n click chu\u1ED9t v\xE0 g\xF5 ph\xEDm l\u1EB7p l\u1EA1i.",
          "Cho ph\xE9p Robot v\u1EADn h\xE0nh t\u1EF1 \u0111\u1ED9ng 24/7/365 xuy\xEAn l\u1EC5 T\u1EBFt kh\xF4ng b\u1ECB gi\u1EDBi h\u1EA1n b\u1EDFi ca k\xEDp."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu t\u1ED1c \u0111\u1ED9 & \u0111\u1ED9 ch\xEDnh x\xE1c",
        items: [
          "R\xFAt ng\u1EAFn th\u1EDDi gian x\u1EED l\xFD lu\u1ED3ng ho\xE0n ti\u1EC1n v\xE0 \u0111\u1ED1i so\xE1t giao d\u1ECBch chu\u1EA9n t\u1EEB 48 gi\u1EDD xu\u1ED1ng c\xF2n \u2264 90 gi\xE2y.",
          "Gi\u1EA3m 50% t\u1ED5ng t\u1EF7 l\u1EC7 sai s\xF3t nghi\u1EC7p v\u1EE5 do con ng\u01B0\u1EDDi g\xE2y ra; \u0111\u1EA1t \u0111\u1ED9 ch\xEDnh x\xE1c 99.9% \u1EDF c\xE1c b\u01B0\u1EDBc ki\u1EC3m tra s\u1ED1 h\u1ECDc c\u1EE7a Robot.",
          'Tri\u1EC7t ti\xEAu ho\xE0n to\xE0n l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi/chat kh\xE1ch h\xE0ng h\u1ECFi l\u1EA1i "bao gi\u1EDD ti\u1EC1n v\u1EC1" nh\u1EDD t\u1ED1c \u0111\u1ED9 x\u1EED l\xFD t\u1EE9c th\xEC.'
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu an to\xE0n & t\u1ED1i \u01B0u chi ph\xED",
        items: [
          "K\u1EBFt n\u1ED1i RPA qua t\xE0i kho\u1EA3n \u0111\u1ECBnh danh chuy\xEAn bi\u1EC7t tu\xE2n th\u1EE7 nghi\xEAm ng\u1EB7t gi\u1EDBi h\u1EA1n h\u1EA1n m\u1EE9c t\xE0i ch\xEDnh v\xE0 ki\u1EC3m so\xE1t l\u1ED7i an to\xE0n (Exception Handling).",
          "Gi\u1EA3i ph\xF3ng t\u01B0\u01A1ng \u0111\u01B0\u01A1ng 30\u201340% qu\u1EF9 gi\u1EDD c\xF4ng Back-office chuy\u1EC3n sang c\xE1c nhi\u1EC7m v\u1EE5 ch\u0103m s\xF3c gi\xE1 tr\u1ECB cao.",
          "H\u1EA5p th\u1EE5 \u0111\u01B0\u1EE3c t\u1EA3i t\u0103ng \u0111\u1ED9t bi\u1EBFn g\u1EA5p 5 l\u1EA7n trong m\xF9a cao \u0111i\u1EC3m m\xE0 kh\xF4ng c\u1EA7n tuy\u1EC3n d\u1EE5ng nh\xE2n s\u1EF1 th\u1EDDi v\u1EE5."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Kh\u1EA3o s\xE1t & ch\u1EA5m \u0111i\u1EC3m c\u01A1 h\u1ED9i t\u1EF1 \u0111\u1ED9ng h\xF3a (Automation Discovery)",
        intro: "Ch\u1ECDn \u0111\xFAng c\xE1c quy tr\xECnh mang l\u1EA1i hi\u1EC7u qu\u1EA3 cao nh\u1EA5t v\xE0 \xEDt r\u1EE7i ro ngo\u1EA1i l\u1EC7 nh\u1EA5t \u0111\u1EC3 \u0111\u01B0a v\xE0o l\xE0n s\xF3ng RPA \u0111\u1EA7u ti\xEAn.",
        tasks: [
          "Ki\u1EC3m k\xEA to\xE0n b\u1ED9 danh m\u1EE5c t\xE1c v\u1EE5 Back-office v\xE0 Tuy\u1EBFn 1 c\xF3 kh\u1ED1i l\u01B0\u1EE3ng l\u1EDBn (>500 l\u01B0\u1EE3t/tu\u1EA7n) v\xE0 quy t\u1EAFc logic r\xF5 r\xE0ng.",
          "Ch\u1EA5m \u0111i\u1EC3m t\u1EEBng t\xE1c v\u1EE5 theo 4 ti\xEAu ch\xED: T\u1EA7n su\u1EA5t l\u1EB7p l\u1EA1i \u2013 Th\u1EDDi gian x\u1EED l\xFD tay \u2013 T\u1EF7 l\u1EC7 sai s\xF3t hi\u1EC7n t\u1EA1i \u2013 \u0110\u1ED9 \u1ED5n \u0111\u1ECBnh c\u1EE7a ph\u1EA7n m\u1EC1m thao t\xE1c.",
          "B\xF3c t\xE1ch t\u1EEBng b\u01B0\u1EDBc nh\u1EA5p chu\u1ED9t (Click-level Process Definition Document - PDD) \u0111\u1EC3 chu\u1EA9n h\xF3a tr\u01B0\u1EDBc khi giao Robot h\u1ECDc.",
          "Lo\u1EA1i b\u1ECF c\xE1c b\u01B0\u1EDBc th\u1EEBa ho\u1EB7c quy tr\xECnh ch\u01B0a chu\u1EA9n h\xF3a (kh\xF4ng t\u1EF1 \u0111\u1ED9ng h\xF3a m\u1ED9t quy tr\xECnh h\u1ED7n lo\u1EA1n).",
          "X\xE2y d\u1EF1ng l\u1ED9 tr\xECnh ROI d\u1EF1 ki\u1EBFn cho Top 10 quy tr\xECnh \u01B0u ti\xEAn: \u0110\u1ED1i so\xE1t giao d\u1ECBch l\u1ED7i, Ho\xE0n ti\u1EC1n t\u1EF1 \u0111\u1ED9ng, Ph\xE2n lo\u1EA1i chuy\u1EC3n ticket, C\u1EADp nh\u1EADt h\u1ED3 s\u01A1."
        ],
        deliverable: "Danh m\u1EE5c 10 Quy tr\xECnh T\u1EF1 \u0111\u1ED9ng h\xF3a \u01AFu ti\xEAn k\xE8m H\u1ED3 s\u01A1 PDD & D\u1EF1 to\xE1n ROI."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Ph\xE1t tri\u1EC3n Robot RPA \u0111\u1ED1i so\xE1t & ho\xE0n ti\u1EC1n 90 gi\xE2y (UiPath)",
        intro: 'Thi\u1EBFt l\u1EADp \u0111\u1ED9i ng\u0169 "nh\xE2n s\u1EF1 s\u1ED1" l\xE0m vi\u1EC7c ch\xEDnh x\xE1c gi\u1EEFa c\xE1c h\u1EC7 th\u1ED1ng Core Banking c\u0169 v\xE0 CRM.',
        tasks: [
          "L\u1EADp tr\xECnh Robot UiPath t\u1EF1 \u0111\u1ED9ng \u0111\u1ECDc h\xE0ng \u0111\u1EE3i ticket ho\xE0n ti\u1EC1n/\u0111\u1ED1i so\xE1t m\u1EDBi tr\xEAn CRM m\u1ED7i 60 gi\xE2y.",
          "Robot \u0111\u0103ng nh\u1EADp an to\xE0n v\xE0o c\u1ED5ng \u0111\u1ED1i so\xE1t ng\xE2n h\xE0ng/Core Banking, \u0111\u1ED1i chi\u1EBFu m\xE3 giao d\u1ECBch, s\u1ED1 ti\u1EC1n v\xE0 tr\u1EA1ng th\xE1i thanh to\xE1n theo \u0111\xFAng k\u1ECBch b\u1EA3n Maker-Checker.",
          "V\u1EDBi c\xE1c ca kh\u1EDBp \u0111i\u1EC1u ki\u1EC7n chu\u1EA9n v\xE0 trong h\u1EA1n m\u1EE9c an to\xE0n, Robot t\u1EF1 \u0111\u1ED9ng th\u1EF1c thi l\u1EC7nh ho\xE0n ti\u1EC1n/c\u1EADp nh\u1EADt k\u1EBFt qu\u1EA3 v\xE0 g\u1EEDi tin nh\u1EAFn x\xE1c nh\u1EADn cho kh\xE1ch.",
          "V\u1EDBi c\xE1c ca c\xF3 d\u1EA5u hi\u1EC7u b\u1EA5t th\u01B0\u1EDDng, v\u01B0\u1EE3t h\u1EA1n m\u1EE9c ho\u1EB7c thi\u1EBFu d\u1EEF li\u1EC7u, Robot t\u1EF1 \u0111\u1ED9ng g\u1EAFn c\u1EDD ngo\u1EA1i l\u1EC7 (Business Exception) \u0111\u1EA9y v\u1EC1 m\xE0n h\xECnh Chuy\xEAn vi\xEAn duy\u1EC7t.",
          "Ghi nh\u1EADn \u0111\u1EA7y \u0111\u1EE7 \u1EA3nh ch\u1EE5p m\xE0n h\xECnh b\u1EB1ng ch\u1EE9ng (Audit Evidence) c\u1EE7a t\u1EEBng giao d\u1ECBch v\xE0o ticket CRM."
        ],
        note: "M\u1ECDi l\u1EC7nh t\xE0i ch\xEDnh c\u1EE7a Robot \u0111\u1EC1u ch\u1EA1y d\u01B0\u1EDBi gi\u1EDBi h\u1EA1n h\u1EA1n m\u1EE9c k\xE9p (theo giao d\u1ECBch v\xE0 theo ng\xE0y) k\xE8m c\u1EA7u dao ng\u1EAFt kh\u1EA9n c\u1EA5p (Kill Switch).",
        deliverable: "H\u1EC7 th\u1ED1ng Robot RPA \u0110\u1ED1i so\xE1t & Ho\xE0n ti\u1EC1n 90 gi\xE2y v\u1EADn h\xE0nh li\xEAn t\u1EE5c 24/7."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Tri\u1EC3n khai Auto-Ticketing & \u0111\u1ECBnh tuy\u1EBFn ph\xE2n lo\u1EA1i t\u1EF1 \u0111\u1ED9ng",
        intro: "Gi\u1EA3i ph\xF3ng con ng\u01B0\u1EDDi kh\u1ECFi vi\u1EC7c ng\u1ED3i \u0111\u1ECDc t\u1EEBng email/form \u0111\u1EC3 ph\xE2n lo\u1EA1i v\xE0 g\xE1n nh\xE3n th\u1EE7 c\xF4ng.",
        tasks: [
          "C\u1EA5u h\xECnh Robot/Automation Engine t\u1EF1 \u0111\u1ED9ng tr\xEDch xu\u1EA5t m\xE3 \u0111\u01A1n h\xE0ng, s\u1ED1 \u0111i\u1EC7n tho\u1EA1i, s\u1ED1 ti\u1EC1n t\u1EEB n\u1ED9i dung email v\xE0 bi\u1EC3u m\u1EABu \u0111\xEDnh k\xE8m.",
          "T\u1EF1 \u0111\u1ED9ng ph\xE2n lo\u1EA1i nh\xF3m v\u1EA5n \u0111\u1EC1, g\xE1n m\u1EE9c \u0111\u1ED9 \u01B0u ti\xEAn v\xE0 chuy\u1EC3n th\u1EB3ng t\u1EDBi \u0111\xFAng h\xE0ng \u0111\u1EE3i Tuy\u1EBFn 2 ho\u1EB7c Ph\xF2ng ban chuy\xEAn m\xF4n.",
          "T\u1EF1 \u0111\u1ED9ng g\u1ED9p c\xE1c ticket tr\xF9ng l\u1EB7p do m\u1ED9t kh\xE1ch h\xE0ng g\u1EEDi nhi\u1EC1u l\u1EA7n li\xEAn ti\u1EBFp trong v\xF2ng 1 gi\u1EDD v\u1EC1 c\xF9ng m\u1ED9t lu\u1ED3ng x\u1EED l\xFD.",
          "T\u1EF1 \u0111\u1ED9ng ki\u1EC3m tra v\xE0 \u0111\xF3ng c\xE1c ticket ch\u1EDD kh\xE1ch b\u1ED5 sung th\xF4ng tin qu\xE1 th\u1EDDi h\u1EA1n quy \u0111\u1ECBnh k\xE8m tin nh\u1EAFn nh\u1EAFc nh\u1EB9.",
          'Gi\u1EA3m 100% nh\xE2n s\u1EF1 chuy\xEAn ng\u1ED3i "chia b\xE0i" \u0111i\u1EC1u ph\u1ED1i h\u1ED9p th\u01B0 \u0111\u1EBFn th\u1EE7 c\xF4ng.'
        ],
        deliverable: "Lu\u1ED3ng Auto-Ticketing, Auto-Merge v\xE0 Ph\xE2n b\u1ED5 H\xE0ng \u0111\u1EE3i T\u1EF1 \u0111\u1ED9ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "X\xE2y d\u1EF1ng b\u1ED9 Macro 1-Click h\u1ED7 tr\u1EE3 Agent tr\xEAn m\xE0n h\xECnh l\xE0m vi\u1EC7c",
        intro: "\u1EE8ng d\u1EE5ng t\u1EF1 \u0111\u1ED9ng h\xF3a t\u1EE9c th\xEC (Attended Automation) song h\xE0nh c\xF9ng t\u1EEBng thao t\xE1c c\u1EE7a nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u.",
        tasks: [
          "Ph\xE1t tri\u1EC3n thanh c\xF4ng c\u1EE5 Macro 1-Click ngay trong CRM gi\xFAp g\u1ED9p 5\u20137 thao t\xE1c (ch\u1ECDn tr\u1EA1ng th\xE1i + \u0111i\u1EC1n m\u1EABu ghi ch\xFA + g\xE1n th\u1EBB + g\u1EEDi SMS x\xE1c nh\u1EADn + \u0111\xF3ng ticket) th\xE0nh 1 n\xFAt b\u1EA5m.",
          "C\xE0i \u0111\u1EB7t t\xEDnh n\u0103ng t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n th\xF4ng tin \u0111\u1ED1i so\xE1t (Auto-fill) khi Agent chuy\u1EC3n ticket sang B\u1ED9 ph\u1EADn K\u1EBF to\xE1n ho\u1EB7c K\u1EF9 thu\u1EADt.",
          'X\xE2y d\u1EF1ng n\xFAt "Quick Verification Checklist" t\u1EF1 \u0111\u1ED9ng ki\u1EC3m tra \u0111\u1EE7 \u0111i\u1EC1u ki\u1EC7n ho\xE0n ti\u1EC1n/b\u1EA3o h\xE0nh tr\u01B0\u1EDBc khi cho ph\xE9p chuy\u1EC3n c\u1EA5p.',
          "Thi\u1EBFt k\u1EBF c\xE1c ph\xEDm t\u1EAFt b\xE0n ph\xEDm t\xF9y bi\u1EBFn cho nh\xF3m thao t\xE1c l\u1EB7p l\u1EA1i nhi\u1EC1u nh\u1EA5t tr\xEAn ca.",
          "\u0110o l\u01B0\u1EDDng s\u1ED1 gi\xE2y ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c tr\xEAn m\u1ED7i l\u01B0\u1EE3t b\u1EA5m Macro."
        ],
        deliverable: "B\u1ED9 Macro 1-Click Attended Automation t\xEDch h\u1EE3p tr\u1EF1c ti\u1EBFp tr\xEAn Workspace CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ki\u1EC3m so\xE1t an to\xE0n t\xE0i ch\xEDnh, b\u1EA3o m\u1EADt t\xE0i kho\u1EA3n Robot & Stress Test",
        intro: "B\u1EA3o \u0111\u1EA3m Robot ch\u1EA1y nhanh nh\u01B0ng tuy\u1EC7t \u0111\u1ED1i kh\xF4ng \u0111\u01B0\u1EE3c ph\xE9p t\u1EA1o ra r\u1EE7i ro t\xE0i ch\xEDnh hay sai l\u1EC7ch Core.",
        tasks: [
          "L\u01B0u tr\u1EEF th\xF4ng tin \u0111\u0103ng nh\u1EADp c\u1EE7a Robot trong k\xE9t b\u1EA3o m\u1EADt m\xE3 h\xF3a (Credential Vault), thay \u0111\u1ED5i m\u1EADt kh\u1EA9u \u0111\u1ECBnh k\u1EF3 v\xE0 ph\xE2n t\xE1ch m\xF4i tr\u01B0\u1EDDng Test/Prod.",
          "Th\u1EF1c hi\u1EC7n ki\u1EC3m th\u1EED h\xE0ng tr\u0103m k\u1ECBch b\u1EA3n l\u1ED7i (Negative Test Cases): m\u1EA1ng r\u1EDBt gi\u1EEFa ch\u1EEBng, h\u1EC7 th\u1ED1ng Core ph\u1EA3n h\u1ED3i ch\u1EADm, giao di\u1EC7n \u0111\u1ED5i n\xFAt b\u1EA5m.",
          "Thi\u1EBFt l\u1EADp gi\u1EDBi h\u1EA1n ki\u1EC3m so\xE1t ch\u1ED1ng l\u1EB7p (Idempotency Check) b\u1EA3o \u0111\u1EA3m Robot kh\xF4ng bao gi\u1EDD th\u1EF1c thi ho\xE0n ti\u1EC1n 2 l\u1EA7n cho c\xF9ng 1 giao d\u1ECBch.",
          "Ch\u1EA1y song song ki\u1EC3m tra ch\xE9o 100% giao d\u1ECBch \u0111\u1EA7u ti\xEAn c\u1EE7a Robot v\u1EDBi chuy\xEAn vi\xEAn ki\u1EC3m so\xE1t n\u1ED9i b\u1ED9 trong 2 tu\u1EA7n \u0111\u1EA7u.",
          "Trang b\u1ECB c\u01A1 ch\u1EBF t\u1EA1m d\u1EEBng t\u1EF1 \u0111\u1ED9ng (Circuit Breaker) n\u1EBFu t\u1EF7 l\u1EC7 l\u1ED7i k\u1EF9 thu\u1EADt c\u1EE7a Robot v\u01B0\u1EE3t qu\xE1 2%."
        ],
        deliverable: "B\xE1o c\xE1o Ki\u1EC3m to\xE1n An to\xE0n T\xE0i ch\xEDnh RPA v\xE0 C\u01A1 ch\u1EBF Ch\u1ED1ng l\u1EB7p \u2013 Ng\u1EAFt kh\u1EA9n c\u1EA5p."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Thi\u1EBFt l\u1EADp Orchestrator gi\xE1m s\xE1t Robot & b\xE0n giao \u0111\u1ED9i v\u1EADn h\xE0nh",
        intro: "\u0110\xE0o t\u1EA1o nh\xE2n s\u1EF1 CSKH l\xE0m ch\u1EE7 c\xF4ng ngh\u1EC7 m\u1EDBi thay v\xEC e ng\u1EA1i b\u1ECB thay th\u1EBF.",
        tasks: [
          "Thi\u1EBFt l\u1EADp b\u1EA3ng \u0111i\u1EC1u khi\u1EC3n trung t\xE2m (RPA Orchestrator Dashboard) theo d\xF5i tr\u1EA1ng th\xE1i s\u1ED1ng, s\u1ED1 l\u01B0\u1EE3ng ca Robot \u0111\xE3 x\u1EED l\xFD v\xE0 h\xE0ng \u0111\u1EE3i ngo\u1EA1i l\u1EC7.",
          '\u0110\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 Senior Back-office tr\u1EDF th\xE0nh "Ng\u01B0\u1EDDi gi\xE1m s\xE1t & x\u1EED l\xFD ngo\u1EA1i l\u1EC7 cho Robot" (Bot Supervisors).',
          "Chuy\u1EC3n d\u1ECBch nh\xE2n s\u1EF1 d\xF4i d\u01B0 t\u1EEB nh\u1EADp li\u1EC7u th\u1EE7 c\xF4ng sang c\xE1c c\xF4ng vi\u1EC7c c\xF3 gi\xE1 tr\u1ECB cao h\u01A1n nh\u01B0 g\u1ECDi \u0111i\u1EC7n Win-back, ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng QA v\xE0 ch\u0103m s\xF3c VIP.",
          'Truy\u1EC1n th\xF4ng r\xF5 \u0111\u1ECBnh h\u01B0\u1EDBng: "Robot l\xE0m vi\u1EC7c m\xE1y m\xF3c \u0111\u1EC3 con ng\u01B0\u1EDDi l\xE0m vi\u1EC7c c\u1EE7a tr\xE1i tim v\xE0 tr\xED tu\u1EC7".',
          "Thi\u1EBFt l\u1EADp quy tr\xECnh c\u1EA3nh b\xE1o IT ngay khi \u1EE9ng d\u1EE5ng Core n\xE2ng c\u1EA5p giao di\u1EC7n l\xE0m \u1EA3nh h\u01B0\u1EDFng \u0111\u1EBFn k\u1ECBch b\u1EA3n nh\u1EA5p chu\u1ED9t c\u1EE7a Robot."
        ],
        deliverable: "Dashboard Gi\xE1m s\xE1t RPA Orchestrator v\xE0 L\u1ED9 tr\xECnh Chuy\u1EC3n \u0111\u1ED5i Vai tr\xF2 Nh\xE2n s\u1EF1."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng ROI gi\u1EDD c\xF4ng & m\u1EDF r\u1ED9ng h\u1EC7 sinh th\xE1i t\u1EF1 \u0111\u1ED9ng h\xF3a",
        intro: "Li\xEAn t\u1EE5c nh\xE2n r\u1ED9ng m\xF4 h\xECnh Robot sang c\xE1c quy tr\xECnh h\u1EADu c\u1EA7n kh\xE1c trong to\xE0n kh\u1ED1i d\u1ECBch v\u1EE5.",
        tasks: [
          "Theo d\xF5i ch\xEDnh x\xE1c s\u1ED1 gi\u1EDD c\xF4ng Robot l\xE0m thay (Hours Saved), t\u1ED1c \u0111\u1ED9 ho\xE0n ti\u1EC1n trung b\xECnh v\xE0 t\u1EF7 l\u1EC7 sai s\xF3t h\xE0ng th\xE1ng.",
          "Ph\xE1t tri\u1EC3n sang giai \u0111o\u1EA1n 2: k\u1EBFt h\u1EE3p RPA v\u1EDBi OCR/AI \u0111\u1EC3 \u0111\u1ECDc t\u1EF1 \u0111\u1ED9ng h\xF3a \u0111\u01A1n, gi\u1EA5y t\u1EDD KYC v\xE0 ch\u1EE9ng t\u1EEB chuy\u1EC3n kho\u1EA3n kh\xE1ch h\xE0ng g\u1EEDi l\xEAn.",
          "M\u1EDF r\u1ED9ng quy m\xF4 c\u1EE5m Robot x\u1EED l\xFD linh ho\u1EA1t trong c\xE1c d\u1ECBp cao \u0111i\u1EC3m th\u01B0\u01A1ng m\u1EA1i cu\u1ED1i n\u0103m.",
          "B\u1EA3o tr\xEC, t\u1ED1i \u01B0u t\u1ED1c \u0111\u1ED9 th\u1EF1c thi c\u1EE7a c\xE1c k\u1ECBch b\u1EA3n Robot hi\u1EC7n h\u1EEFu m\u1ED7i qu\xFD.",
          "B\xE1o c\xE1o hi\u1EC7u qu\u1EA3 t\xE0i ch\xEDnh th\u1EF1c t\u1EBF g\u1EEDi Ban Gi\xE1m \u0111\u1ED1c v\xE0 H\u1ED9i \u0111\u1ED3ng C\xF4ng ngh\u1EC7."
        ],
        deliverable: "B\xE1o c\xE1o ROI T\u1EF1 \u0111\u1ED9ng h\xF3a RPA H\xE0ng qu\xFD v\xE0 L\u1ED9 tr\xECnh M\u1EDF r\u1ED9ng RPA + AI/OCR."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng chu tr\xECnh tri\u1EC3n khai RPA chu\u1EA9n doanh nghi\u1EC7p: Chu\u1EA9n h\xF3a tr\u01B0\u1EDBc khi T\u1EF1 \u0111\u1ED9ng h\xF3a \u2013 Ki\u1EC3m so\xE1t r\u1EE7i ro t\xE0i ch\xEDnh \u2013 Ch\u1EA1y song song tr\u01B0\u1EDBc khi giao to\xE0n quy\u1EC1n.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "S\xE0ng l\u1ECDc & Chu\u1EA9n h\xF3a", desc: "Kh\u1EA3o s\xE1t PDD, ch\u1ECDn t\xE1c v\u1EE5 l\u1EB7p quy t\u1EAFc r\xF5 v\xE0 lo\u1EA1i b\u1ECF b\u01B0\u1EDBc th\u1EEBa." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Ph\xE1t tri\u1EC3n RPA & Macro", desc: "L\u1EADp tr\xECnh Robot UiPath k\u1EBFt n\u1ED1i CRM\u2013Core v\xE0 x\xE2y b\u1ED9 Macro 1-Click." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Ki\u1EC3m th\u1EED An to\xE0n K\xE9p", desc: "Test k\u1ECBch b\u1EA3n ngo\u1EA1i l\u1EC7, kh\xF3a ch\u1ED1ng tr\xF9ng l\u1EB7p v\xE0 thi\u1EBFt l\u1EADp Vault b\u1EA3o m\u1EADt." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Ch\u1EA1y Song song Ki\u1EC3m ch\xE9o", desc: "Cho Robot ch\u1EA1y c\xF3 gi\xE1m s\xE1t 100% \u0111\u1ED1i chi\u1EBFu v\u1EDBi chuy\xEAn vi\xEAn trong 2 tu\u1EA7n." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "V\u1EADn h\xE0nh 24/7 & M\u1EDF r\u1ED9ng", desc: "Gi\xE1m s\xE1t qua Orchestrator, \u0111o gi\u1EDD c\xF4ng ti\u1EBFt ki\u1EC7m v\xE0 t\xEDch h\u1EE3p th\xEAm OCR." }
      ],
      outro: "Nguy\xEAn t\u1EAFc an to\xE0n b\u1EA5t bi\u1EBFn: m\u1ECDi giao d\u1ECBch ti\u1EC1n t\u1EC7 t\u1EF1 \u0111\u1ED9ng \u0111\u1EC1u c\xF3 d\u1EA5u v\u1EBFt ki\u1EC3m to\xE1n (Audit Trail) v\xE0 gi\u1EDBi h\u1EA1n ng\u01B0\u1EE1ng ki\u1EC3m so\xE1t."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 c\u1EE7a d\u1EF1 \xE1n RPA & Macro 1-Click \u0111\u01B0\u1EE3c \u0111\u1ECBnh l\u01B0\u1EE3ng r\xF5 n\xE9t qua t\u1EF7 l\u1EC7 t\u1EF1 \u0111\u1ED9ng h\xF3a, t\u1ED1c \u0111\u1ED9 ho\xE0n ti\u1EC1n v\xE0 \u0111\u1ED9 ch\xEDnh x\xE1c.",
      table: [
        { category: "T\u1EF7 l\u1EC7 T\u1EF1 \u0111\u1ED9ng H\xF3a T\xE1c v\u1EE5", indicators: "T\u1EF1 \u0111\u1ED9ng h\xF3a 70% c\xE1c thao t\xE1c th\u1EE7 c\xF4ng l\u1EB7p \u0111i l\u1EB7p l\u1EA1i trong v\u1EADn h\xE0nh" },
        { category: "T\u1ED1c \u0111\u1ED9 Ho\xE0n ti\u1EC1n & \u0110\u1ED1i so\xE1t", indicators: "R\xFAt ng\u1EAFn t\u1EEB 48 gi\u1EDD xu\u1ED1ng c\xF2n 90 gi\xE2y cho c\xE1c giao d\u1ECBch chu\u1EA9n" },
        { category: "Gi\u1EA3m Sai s\xF3t Con ng\u01B0\u1EDDi", indicators: "Gi\u1EA3m 50% t\u1ED5ng t\u1EF7 l\u1EC7 sai s\xF3t; b\u01B0\u1EDBc ki\u1EC3m tra Robot \u0111\u1EA1t ch\xEDnh x\xE1c 99.9%" },
        { category: "Gi\u1EA3m N\u1ED7 l\u1EF1c Thao t\xE1c Agent", indicators: "Gi\u1EA3m 50% s\u1ED1 click chu\u1ED9t v\xE0 th\u1EDDi gian Wrap-up nh\u1EDD Macro 1-Click" },
        { category: "N\u0103ng l\u1EF1c Ph\u1EE5c v\u1EE5 24/7", indicators: "X\u1EED l\xFD li\xEAn t\u1EE5c xuy\xEAn \u0111\xEAm & cu\u1ED1i tu\u1EA7n kh\xF4ng t\u1EA1o t\u1ED3n \u0111\u1ECDng \u0111\u1EA7u tu\u1EA7n" },
        { category: "An to\xE0n Giao d\u1ECBch T\xE0i ch\xEDnh", indicators: "0 s\u1EF1 c\u1ED1 ho\xE0n ti\u1EC1n tr\xF9ng l\u1EB7p ho\u1EB7c v\u01B0\u1EE3t h\u1EA1n m\u1EE9c ki\u1EC3m so\xE1t" },
        { category: "Gi\u1EA3i ph\xF3ng Qu\u1EF9 gi\u1EDD C\xF4ng", indicators: "Ti\u1EBFt ki\u1EC7m h\xE0ng ngh\xECn gi\u1EDD Back-office m\u1ED7i qu\xFD cho nhi\u1EC7m v\u1EE5 gi\xE1 tr\u1ECB cao" }
      ],
      outro: "S\u1ED1 l\u01B0\u1EE3ng ca Robot ho\xE0n th\xE0nh v\xE0 th\u1EDDi gian x\u1EED l\xFD trung b\xECnh \u0111\u01B0\u1EE3c theo d\xF5i tr\u1EF1c ti\u1EBFp tr\xEAn RPA Orchestrator."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m T\u1EF1 \u0111\u1ED9ng h\xF3a Quy tr\xECnh d\u1EABn d\u1EAFt chuy\u1EC3n \u0111\u1ED5i t\u1EEB thao t\xE1c tay sang v\u1EADn h\xE0nh c\xF9ng Robot, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "T\xECm ki\u1EBFm c\u01A1 h\u1ED9i RPA", desc: "Ph\xE1t hi\u1EC7n \u0111\xFAng nh\u1EEFng quy tr\xECnh l\u1EB7p t\u1ED1n c\xF4ng nh\u1EA5t v\xE0 chu\u1EA9n h\xF3a logic tr\u01B0\u1EDBc khi vi\u1EBFt Bot." },
        { role: "Thi\u1EBFt k\u1EBF lu\u1ED3ng an to\xE0n", desc: "X\xE2y d\u1EF1ng quy t\u1EAFc ngo\u1EA1i l\u1EC7, h\u1EA1n m\u1EE9c t\xE0i ch\xEDnh v\xE0 ch\u1ED1ng l\u1EB7p cho Robot t\u01B0\u01A1ng t\xE1c Core." },
        { role: "Th\xFAc \u0111\u1EA9y Macro 1-Click", desc: "\u0110\u01B0a t\u1EF1 \u0111\u1ED9ng h\xF3a t\u1EE9c th\xEC v\xE0o t\u1EEBng thao t\xE1c \u0111\xF3ng ticket v\xE0 chuy\u1EC3n c\u1EA5p c\u1EE7a Agent." },
        { role: "\u0110i\u1EC1u ph\u1ED1i IT \u2013 T\xE0i ch\xEDnh", desc: "Thuy\u1EBFt ph\u1EE5c v\xE0 \u0111\u1ED3ng b\u1ED9 ti\xEAu chu\u1EA9n ki\u1EC3m to\xE1n v\u1EDBi K\u1EBF to\xE1n, An to\xE0n th\xF4ng tin v\xE0 Tech." },
        { role: "Qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i nh\xE2n s\u1EF1", desc: "\u0110\xE0o t\u1EA1o nh\xE2n vi\xEAn Back-office n\xE2ng c\u1EA5p vai tr\xF2 th\xE0nh Bot Supervisor thay v\xEC lo m\u1EA5t vi\u1EC7c." },
        { role: "Ki\u1EC3m so\xE1t v\u1EADn h\xE0nh Bot", desc: "Theo d\xF5i Orchestrator, x\u1EED l\xFD nhanh khi giao di\u1EC7n ph\u1EA7n m\u1EC1m l\xF5i thay \u0111\u1ED5i." },
        { role: "\u0110o l\u01B0\u1EDDng ROI", desc: "Ch\u1EE9ng minh m\u1EE9c gi\u1EA3m th\u1EDDi gian ho\xE0n ti\u1EC1n 48h \u2192 90s v\xE0 hi\u1EC7u qu\u1EA3 ti\u1EBFt ki\u1EC7m nh\xE2n l\u1EF1c." }
      ]
    },
    expectedOutcomes: {
      intro: "C\xF4ng ngh\u1EC7 RPA v\xE0 Macro 1-Click mang l\u1EA1i t\u1ED1c \u0111\u1ED9 x\u1EED l\xFD v\u01B0\u1EE3t tr\u1ED9i v\xE0 gi\u1EA3i ph\xF3ng n\u0103ng l\u01B0\u1EE3ng s\xE1ng t\u1EA1o cho \u0111\u1ED9i ng\u0169:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Chuy\u1EC3n d\u1ECBch l\u1EF1c l\u01B0\u1EE3ng t\u1EEB nh\u1EADp li\u1EC7u c\u01A1 h\u1ECDc sang ch\u0103m s\xF3c chuy\xEAn s\xE2u v\xE0 ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "T\u1EF1 \u0111\u1ED9ng h\xF3a 70% thao t\xE1c l\u1EB7p; bi\u1EBFn quy tr\xECnh ho\xE0n ti\u1EC1n 48 gi\u1EDD th\xE0nh tr\u1EA3i nghi\u1EC7m 90 gi\xE2y." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Gi\u1EA3m h\u1EB3n c\xF4ng vi\u1EC7c nh\xE0m ch\xE1n g\xE2y sai s\xF3t; Agent l\xE0m vi\u1EC7c nh\u1EB9 nh\xE0ng h\u01A1n nh\u1EDD Macro 1-Click." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "C\u1EA7u n\u1ED1i RPA k\u1EBFt n\u1ED1i m\u01B0\u1EE3t m\xE0 c\xE1c h\u1EC7 th\u1ED1ng Core c\u0169 v\u1EDBi CRM hi\u1EC7n \u0111\u1EA1i kh\xF4ng c\u1EA7n ch\u1EDD \u0111\u1EA1i tu API." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Nh\u1EADn l\u1EA1i ti\u1EC1n ho\xE0n v\xE0 k\u1EBFt qu\u1EA3 \u0111\u1ED1i so\xE1t ch\u1EC9 sau 90 gi\xE2y, x\xF3a b\u1ECF n\u1ED7i lo ch\u1EDD \u0111\u1EE3i nhi\u1EC1u ng\xE0y." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Gi\u1EA3m 50% sai s\xF3t v\u1EADn h\xE0nh v\xE0 m\u1EDF r\u1ED9ng c\xF4ng su\u1EA5t x\u1EED l\xFD cao \u0111i\u1EC3m kh\xF4ng c\u1EA7n ph\xECnh to bi\xEAn ch\u1EBF." }
      ],
      outro: "H\u1EC7 sinh th\xE1i RPA ti\u1EBFp t\u1EE5c \u0111\u01B0\u1EE3c m\u1EDF r\u1ED9ng k\u1EBFt h\u1EE3p c\xF9ng AI/OCR \u0111\u1EC3 t\u1EF1 \u0111\u1ED9ng h\xF3a tr\u1ECDn v\u1EB9n h\xE0nh tr\xECnh h\u1EADu c\u1EA7n d\u1ECBch v\u1EE5."
    },
    philosophy: {
      paragraphs: [
        "\u0110\u1EEBng b\u1EAFt b\u1ED9 n\xE3o tuy\u1EC7t v\u1EDDi c\u1EE7a con ng\u01B0\u1EDDi \u0111i l\xE0m c\xF4ng vi\u1EC7c sao ch\xE9p d\u1EEF li\u1EC7u nh\u01B0 m\u1ED9t c\xE1i m\xE1y su\u1ED1t t\xE1m ti\u1EBFng m\u1ED7i ng\xE0y. Vi\u1EC7c g\xEC c\xF3 quy t\u1EAFc l\u1EB7p l\u1EA1i r\xF5 r\xE0ng h\xE3y giao cho Robot l\xE0m v\u1EDBi t\u1ED1c \u0111\u1ED9 90 gi\xE2y v\xE0 \u0111\u1ED9 ch\xEDnh x\xE1c 99.9%; c\xF2n nh\u1EEFng t\xECnh hu\u1ED1ng c\u1EA7n s\u1EF1 l\u1EAFng nghe, ph\xE1n \u0111o\xE1n tinh t\u1EBF v\xE0 an \u1EE7i tr\xE1i tim kh\xE1ch h\xE0ng m\u1EDBi l\xE0 s\xE2n kh\u1EA5u c\u1EE7a con ng\u01B0\u1EDDi.",
        "Trong cu\u1ED9c \u0111ua tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng, vi\u1EC7c ho\xE0n tr\u1EA3 ti\u1EC1n l\u1ED7i trong 90 gi\xE2y thay v\xEC 48 gi\u1EDD mang l\u1EA1i ni\u1EC1m tin l\u1EDBn h\u01A1n h\xE0ng tr\u0103m l\u1EDDi xin l\u1ED7i hoa m\u1EF9.",
        "T\u1EF1 \u0111\u1ED9ng h\xF3a th\xE0nh c\xF4ng kh\xF4ng ph\u1EA3i l\xE0 c\u1EAFt b\u1ECF y\u1EBFu t\u1ED1 con ng\u01B0\u1EDDi, m\xE0 l\xE0 gi\u1EA3i ph\xF3ng con ng\u01B0\u1EDDi kh\u1ECFi s\u1EF1 nh\xE0m ch\xE1n \u0111\u1EC3 h\u1ECD v\u01B0\u01A1n t\u1EDBi nh\u1EEFng gi\xE1 tr\u1ECB cao h\u01A1n."
      ],
      coreMessage: "T\u1EF1 \u0111\u1ED9ng h\xF3a thao t\xE1c, gi\u1EA3i ph\xF3ng t\u01B0 duy, n\xE2ng t\u1EA7m gi\xE1 tr\u1ECB."
    }
  },
  p4_4: {
    subtitleEn: "Omnichannel AI Chatbot & Voicebot with Hallucination-Free RAG",
    tagline: "AI Bot \u0111a k\xEAnh 24/7 \u2013 Ki\u1EBFn tr\xFAc RAG ch\u1ED1ng \u1EA3o gi\xE1c \u2013 X\u1EED l\xFD 180,000+ l\u01B0\u1EE3t/th\xE1ng \u2013 Chuy\u1EC3n ng\u01B0\u1EDDi m\u01B0\u1EE3t m\xE0.",
    overview: [
      "Ph\xE1t tri\u1EC3n Chatbot v\xE0 Voicebot AI \u0111a k\xEAnh l\xE0 d\u1EF1 \xE1n x\xE2y d\u1EF1ng Tr\u1EE3 l\xFD \u1EA3o th\xF4ng minh th\u1EBF h\u1EC7 m\u1EDBi \u1EE9ng d\u1EE5ng m\xF4 h\xECnh Ng\xF4n ng\u1EEF T\u1EF1 nhi\xEAn (NLP ti\u1EBFng Vi\u1EC7t) v\xE0 Generative AI k\u1EBFt h\u1EE3p Ki\u1EBFn tr\xFAc RAG (Retrieval-Augmented Generation) ph\u1EE5c v\u1EE5 t\u1EF1 \u0111\u1ED9ng 24/7/365 tr\xEAn Livechat, Mobile App, Zalo, Facebook v\xE0 K\xEAnh Tho\u1EA1i t\u1ED5ng \u0111\xE0i.",
      'Kh\xE1c v\u1EDBi c\xE1c Chatbot c\xE2y k\u1ECBch b\u1EA3n b\u1EA5m n\xFAt c\u1EE9ng nh\u1EAFc hay c\xE1c Bot AI \u0111\u1EA1i tr\xE0 d\u1EC5 g\u1EB7p l\u1ED7i "\u1EA3o gi\xE1c th\xF4ng tin" (Hallucination - t\u1EF1 b\u1ECBa ch\xEDnh s\xE1ch), h\u1EC7 th\u1ED1ng ch\u1EC9 \u0111\u01B0\u1EE3c ph\xE9p truy xu\u1EA5t c\xE2u tr\u1EA3 l\u1EDDi t\u1EEB Kho Tri th\u1EE9c Chu\u1EA9n h\xF3a n\u1ED9i b\u1ED9 c\xF3 tr\xEDch d\u1EABn r\xF5 r\xE0ng, \u0111\u1ED3ng th\u1EDDi trang b\u1ECB c\u01A1 ch\u1EBF Human Handoff th\xF4ng minh t\u1EF1 \u0111\u1ED9ng b\xE0n giao ngay cho nh\xE2n vi\xEAn th\u1EADt khi ph\xE1t hi\u1EC7n c\u1EA3m x\xFAc ti\xEAu c\u1EF1c ho\u1EB7c nghi\u1EC7p v\u1EE5 ph\u1EE9c t\u1EA1p.',
      "V\u1EDBi vai tr\xF2 Ch\u1EE7 s\u1EDF h\u1EEFu S\u1EA3n ph\u1EA9m Tr\u1EE3 l\xFD AI CSKH, tr\u1ECDng t\xE2m l\xE0 l\xE0m s\u1EA1ch d\u1EEF li\u1EC7u tri th\u1EE9c \u0111\u1EA7u v\xE0o, ki\u1EC3m so\xE1t ch\u1EB7t ch\u1EBD \u0111\u1ED9 ch\xEDnh x\xE1c nghi\u1EC7p v\u1EE5 v\xE0 tinh ch\u1EC9nh gi\u1ECDng \u0111i\u1EC7u t\u1EF1 nhi\xEAn, gi\xFAp Bot t\u1EF1 \u0111\u1ED9ng gi\u1EA3i quy\u1EBFt ho\xE0n ch\u1EC9nh >180,000 l\u01B0\u1EE3t y\xEAu c\u1EA7u/th\xE1ng, gi\u1EA3m 60% tin nh\u1EAFn d\u1ED3n v\u1EC1 nh\xE2n vi\xEAn v\xE0 gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch nh\xE2n s\u1EF1 t\u1ED5ng \u0111\xE0i."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi n\xE2ng c\u1EA5p l\xEAn Chatbot/Voicebot AI ki\u1EBFn tr\xFAc RAG, h\u1EC7 th\u1ED1ng h\u1ED7 tr\u1EE3 t\u1EF1 \u0111\u1ED9ng c\u0169 v\xE0 t\u1ED5ng \u0111\xE0i g\u1EB7p ph\u1EA3i 7 r\xE0o c\u1EA3n l\u1EDBn:",
      challenges: [
        "T\u1EDBi 60% l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi v\xE0 tin nh\u1EAFn \u0111\u1ED5 v\u1EC1 nh\xE2n vi\xEAn l\xE0 c\xE1c c\xE2u h\u1ECFi \u0111\u01A1n gi\u1EA3n l\u1EB7p \u0111i l\u1EB7p l\u1EA1i (h\u1ECFi gi\u1EDD l\xE0m vi\u1EC7c, ph\xED d\u1ECBch v\u1EE5, ki\u1EC3m tra \u0111\u01A1n, h\u01B0\u1EDBng d\u1EABn thao t\xE1c) g\xE2y t\u1EAFc ngh\u1EBDn cho ca kh\u1EA9n c\u1EA5p.",
        'Chatbot \u0111\u1EDDi c\u0169 d\xF9ng c\xE2y k\u1ECBch b\u1EA3n t\u1EEB kh\xF3a c\u1EE9ng nh\u1EAFc khi\u1EBFn kh\xE1ch h\xE0ng g\xF5 c\xE2u d\xE0i t\u1EF1 nhi\xEAn l\xE0 Bot tr\u1EA3 l\u1EDDi "T\xF4i ch\u01B0a hi\u1EC3u \xFD b\u1EA1n", g\xE2y \u1EE9c ch\u1EBF c\u1EF1c \u0111\u1ED9.',
        '\xC1p d\u1EE5ng Generative AI thu\u1EA7n t\xFAy ti\u1EC1m \u1EA9n r\u1EE7i ro "\u1EA3o gi\xE1c" nghi\xEAm tr\u1ECDng \u2014 Bot c\xF3 th\u1EC3 t\u1EF1 b\u1ECBa ra m\u1EE9c ph\xED, ch\u01B0\u01A1ng tr\xECnh khuy\u1EBFn m\xE3i ho\u1EB7c h\u1EE9a ho\xE0n ti\u1EC1n sai quy \u0111\u1ECBnh.',
        'Nhi\u1EC1u Chatbot thi\u1EBFt k\u1EBF ki\u1EC3u "b\u1EABy kh\xE1ch h\xE0ng" gi\u1EA5u n\xFAt g\u1EB7p nh\xE2n vi\xEAn th\u1EADt, khi\u1EBFn ng\u01B0\u1EDDi d\xF9ng ph\xE1t c\xE1u ph\u1EA3i g\xF5 li\xEAn t\u1EE5c "g\u1EB7p ng\u01B0\u1EDDi th\u1EADt" hay spam k\xFD t\u1EF1.',
        "Khi Bot chuy\u1EC3n cu\u1ED9c h\u1ED9i tho\u1EA1i sang cho Agent, l\u1ECBch s\u1EED n\u1ED9i dung kh\xE1ch \u0111\xE3 trao \u0111\u1ED5i v\u1EDBi Bot b\u1ECB m\u1EA5t ho\u1EB7c Agent ph\u1EA3i h\u1ECFi l\u1EA1i t\u1EEB \u0111\u1EA7u.",
        "Voicebot t\u1ED5ng \u0111\xE0i c\u0169 ph\xE1t \xE2m robot c\u1EE9ng nh\u1EAFc v\xE0 k\xE9m nh\u1EA1y v\u1EDBi gi\u1ECDng v\xF9ng mi\u1EC1n ti\u1EBFng Vi\u1EC7t ho\u1EB7c ti\u1EBFng \u1ED3n n\u1EC1n.",
        "Thi\u1EBFu quy tr\xECnh hu\u1EA5n luy\u1EC7n l\u1EA1i (Retraining) h\xE0ng tu\u1EA7n khi\u1EBFn Bot nhanh ch\xF3ng l\u1EA1c h\u1EADu khi s\u1EA3n ph\u1EA9m c\u1EADp nh\u1EADt t\xEDnh n\u0103ng m\u1EDBi."
      ],
      challengeTitles: [
        "Qu\xE1 t\u1EA3i c\xE2u h\u1ECFi d\u1EC5",
        "Bot k\u1ECBch b\u1EA3n c\u1EE9ng",
        "R\u1EE7i ro AI \u1EA3o gi\xE1c",
        "B\u1EABy gi\u1EA5u g\u1EB7p ng\u01B0\u1EDDi",
        "\u0110\u1EE9t ng\u1EEF c\u1EA3nh Handoff",
        "Voicebot k\xE9m t\u1EF1 nhi\xEAn",
        "Bot ch\u1EADm c\u1EADp nh\u1EADt"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai Tr\u1EE3 l\xFD \u1EA3o AI Bot s\u1EED d\u1EE5ng ki\u1EBFn tr\xFAc RAG kh\xF3a ch\u1EB7t ngu\u1ED3n tri th\u1EE9c chu\u1EA9n ch\u1ED1ng \u1EA3o gi\xE1c, k\u1EBFt h\u1EE3p ph\xE2n t\xEDch c\u1EA3m x\xFAc \u0111\u1EC3 Human Handoff m\u01B0\u1EE3t m\xE0 k\xE8m \u0111\u1EA7y \u0111\u1EE7 ng\u1EEF c\u1EA3nh."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu ch\xEDnh x\xE1c & ch\u1ED1ng \u1EA3o gi\xE1c",
        items: [
          "Tri\u1EC3n khai ki\u1EBFn tr\xFAc RAG (Retrieval-Augmented Generation) bu\u1ED9c AI ch\u1EC9 tr\u1EA3 l\u1EDDi d\u1EF1a tr\xEAn Kho Tri th\u1EE9c Ch\xEDnh th\u1ED1ng \u0111\xE3 duy\u1EC7t, gi\u1EA3m t\u1EF7 l\u1EC7 \u1EA3o gi\xE1c xu\u1ED1ng < 0.2%.",
          "\u0110\u1EA1t \u0111\u1ED9 ch\xEDnh x\xE1c nh\u1EADn di\u1EC7n \xFD \u0111\u1ECBnh ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n & ti\u1EBFng l\xF3ng (Intent Accuracy) \u2265 92% tr\xEAn c\u1EA3 Text v\xE0 Voice.",
          "Thi\u1EBFt l\u1EADp b\u1ED9 l\u1ECDc r\xE0o ch\u1EAFn an to\xE0n (Guardrails) ch\u1EB7n tuy\u1EC7t \u0111\u1ED1i vi\u1EC7c AI t\u1EF1 \u0111\u01B0a ra cam k\u1EBFt t\xE0i ch\xEDnh ho\u1EB7c t\u01B0 v\u1EA5n ngo\xE0i ph\u1EA1m vi."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu tr\u1EA3i nghi\u1EC7m & Handoff",
        items: [
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF Human Handoff th\xF4ng minh: t\u1EF1 \u0111\u1ED9ng n\u1ED1i nh\xE2n vi\xEAn th\u1EADt ngay khi kh\xE1ch mu\u1ED1n g\u1EB7p ng\u01B0\u1EDDi, g\u1EB7p l\u1ED7i ph\u1EE9c t\u1EA1p ho\u1EB7c ph\xE1t hi\u1EC7n c\u1EA3m x\xFAc gi\u1EADn d\u1EEF.",
          "Truy\u1EC1n to\xE0n b\u1ED9 b\u1EA3n t\xF3m t\u1EAFt n\u1ED9i dung v\xE0 d\u1EEF li\u1EC7u x\xE1c th\u1EF1c kh\xE1ch h\xE0ng t\u1EEB Bot sang m\xE0n h\xECnh Agent \u0111\u1EC3 ti\u1EBFp n\u1ED1i ngay kh\xF4ng h\u1ECFi l\u1EA1i.",
          "\u0110\u1EA1t m\u1EE9c \u0111\u1ED9 h\xE0i l\xF2ng v\u1EDBi Tr\u1EE3 l\xFD AI (Bot CSAT) \u2265 88\u201390% t\u01B0\u01A1ng \u0111\u01B0\u01A1ng ti\xEAu chu\u1EA9n d\u1ECBch v\u1EE5 nh\xE2n v\u0103n."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu gi\u1EA3m t\u1EA3i & hi\u1EC7u qu\u1EA3",
        items: [
          "T\u1EF1 \u0111\u1ED9ng x\u1EED l\xFD tr\u1ECDn v\u1EB9n > 180,000 l\u01B0\u1EE3t y\xEAu c\u1EA7u/th\xE1ng (t\u0103ng t\u1EF7 l\u1EC7 Containment Rate \u1ED5n \u0111\u1ECBnh \u1EDF m\u1EE9c 60\u201365%).",
          "Gi\u1EA3m 60% l\u01B0\u1EE3ng tin nh\u1EAFn \u0111\u01A1n gi\u1EA3n d\u1ED3n v\u1EC1 nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u, c\u1EAFt gi\u1EA3m th\u1EDDi gian ch\u1EDD v\xE0o gi\u1EDD cao \u0111i\u1EC3m xu\u1ED1ng g\u1EA7n b\u1EB1ng 0.",
          "Gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch v\u1EADn h\xE0nh t\u1ED5ng \u0111\xE0i \u0111\u1EC3 t\xE1i \u0111\u1EA7u t\u01B0 cho ch\u1EA5t l\u01B0\u1EE3ng v\xE0 \u0111\xE0o t\u1EA1o chuy\xEAn s\xE2u."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "S\u1ED1 h\xF3a & l\xE0m s\u1EA1ch Kho Tri th\u1EE9c RAG chuy\xEAn bi\u1EC7t cho AI (Knowledge Engineering)",
        intro: "D\u1EEF li\u1EC7u \u0111\u1EA7u v\xE0o s\u1EA1ch v\xE0 chu\u1EA9n c\u1EA5u tr\xFAc quy\u1EBFt \u0111\u1ECBnh 80% s\u1EF1 th\xF4ng minh c\u1EE7a Tr\u1EE3 l\xFD \u1EA3o.",
        tasks: [
          "Ki\u1EC3m to\xE1n to\xE0n b\u1ED9 >650 b\xE0i vi\u1EBFt Help Center v\xE0 Visual SOP \u0111\u1EC3 t\xE1ch th\xE0nh c\xE1c \u0111o\u1EA1n tri th\u1EE9c nguy\xEAn t\u1EED (Atomic Knowledge Chunks) d\u1EC5 truy xu\u1EA5t ch\xEDnh x\xE1c.",
          'B\u1ED5 sung b\u1ED9 t\u1EEB \u0111i\u1EC3n \u0111\u1ED3ng ngh\u0129a, vi\u1EBFt t\u1EAFt, ti\u1EBFng l\xF3ng ng\u01B0\u1EDDi Vi\u1EC7t (v\xED d\u1EE5: "ck" = chuy\u1EC3n kho\u1EA3n, "tk" = t\xE0i kho\u1EA3n, "l\u1ED7i 500", "ko v\xF4 \u0111c").',
          "G\u1EAFn si\xEAu d\u1EEF li\u1EC7u (Metadata) ph\xE2n t\xE1ch r\xF5 \u0111i\u1EC1u ki\u1EC7n \xE1p d\u1EE5ng theo t\u1EEBng s\u1EA3n ph\u1EA9m, ph\xE2n kh\xFAc kh\xE1ch h\xE0ng v\xE0 ng\xE0y hi\u1EC7u l\u1EF1c.",
          "Lo\u1EA1i b\u1ECF 100% t\xE0i li\u1EC7u c\u0169 h\u1EBFt h\u1EA1n ra kh\u1ECFi ch\u1EC9 m\u1EE5c Vector Database \u0111\u1EC3 Bot kh\xF4ng bao gi\u1EDD tr\xEDch nh\u1EA7m ch\xEDnh s\xE1ch c\u0169.",
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng \u0111\u1ED3ng b\u1ED9 t\u1EF1 \u0111\u1ED9ng m\u1ED7i khi Knowledge Base n\u1ED9i b\u1ED9 c\xF3 b\xE0i c\u1EADp nh\u1EADt m\u1EDBi."
        ],
        deliverable: "Kho Tri th\u1EE9c Vector Database Chu\u1EA9n h\xF3a v\xE0 T\u1EEB \u0111i\u1EC3n Ng\xF4n ng\u1EEF T\u1EF1 nhi\xEAn CSKH Ti\u1EBFng Vi\u1EC7t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "X\xE2y d\u1EF1ng l\xF5i Generative AI RAG, Guardrails & T\xEDch h\u1EE3p API h\xE0nh \u0111\u1ED9ng",
        intro: 'Bi\u1EBFn Bot t\u1EEB "m\xE1y tr\u1EA3 l\u1EDDi FAQ th\u1EE5 \u0111\u1ED9ng" th\xE0nh tr\u1EE3 l\xFD c\xF3 th\u1EC3 tra c\u1EE9u tr\u1EA1ng th\xE1i v\xE0 thao t\xE1c tr\u1EF1c ti\u1EBFp cho kh\xE1ch.',
        tasks: [
          "Tri\u1EC3n khai ki\u1EBFn tr\xFAc RAG k\u1EBFt h\u1EE3p t\xECm ki\u1EBFm lai (Hybrid Search: Vector + Keyword) \u0111\u1EC3 truy xu\u1EA5t \u0111\xFAng \u0111o\u1EA1n quy \u0111\u1ECBnh trong < 500ms.",
          "Thi\u1EBFt l\u1EADp Prompt h\u1EC7 th\u1ED1ng v\xE0 L\u1EDBp ki\u1EC3m so\xE1t Guardrails nghi\xEAm ng\u1EB7t: c\xE2u n\xE0o kh\xF4ng \u0111\u1EE7 d\u1EEF li\u1EC7u tin c\u1EADy Bot ph\u1EA3i trung th\u1EF1c b\xE1o v\xE0 chuy\u1EC3n sang Agent thay v\xEC \u0111o\xE1n m\xF2.",
          "T\xEDch h\u1EE3p API b\u1EA3o m\u1EADt (Function Calling) cho ph\xE9p Bot \u0111\xE3 x\xE1c th\u1EF1c danh t\xEDnh th\u1EF1c hi\u1EC7n c\xE1c t\xE1c v\u1EE5 th\u1EF1c nh\u01B0: ki\u1EC3m tra tr\u1EA1ng th\xE1i giao d\u1ECBch, tra c\u1EE9u \u0111\u01A1n h\xE0ng, m\u1EDF l\u1EA1i th\xF4ng b\xE1o, c\u1EA5p l\u1EA1i h\xF3a \u0111\u01A1n.",
          "T\xF9y ch\u1EC9nh v\u0103n phong tr\u1EA3 l\u1EDDi (Brand Persona) ng\u1EAFn g\u1ECDn, l\u1ECBch s\u1EF1, t\u1EF1 nhi\xEAn tr\xEAn Chat v\xE0 ng\u1EAFt nh\u1ECBp r\xF5 r\xE0ng d\u1EC5 nghe tr\xEAn Voicebot.",
          "Tri\u1EC3n khai b\u1ED9 l\u1ECDc che gi\u1EA5u th\xF4ng tin c\xE1 nh\xE2n (PII Redaction) tr\u01B0\u1EDBc khi g\u1EEDi qua c\xE1c m\xF4 h\xECnh x\u1EED l\xFD ng\xF4n ng\u1EEF."
        ],
        note: 'Bot tu\xE2n th\u1EE7 quy t\u1EAFc "3 l\u1EA7n kh\xF4ng x\xE1c \u0111\u1ECBnh ho\u1EB7c 1 d\u1EA5u hi\u1EC7u b\u1EE9c x\xFAc = chuy\u1EC3n ng\u01B0\u1EDDi th\u1EADt ngay" ch\u1EE9 kh\xF4ng v\xF2ng vo gi\u1EEF kh\xE1ch.',
        deliverable: "H\u1EC7 th\u1ED1ng AI Chatbot & Voicebot ki\u1EBFn tr\xFAc RAG t\xEDch h\u1EE3p API Tra c\u1EE9u Th\u1EF1c t\u1EBF & Guardrails."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Thi\u1EBFt k\u1EBF c\u01A1 ch\u1EBF Human Handoff th\xF4ng minh & truy\u1EC1n ng\u1EEF c\u1EA3nh",
        intro: "B\u1EA3o \u0111\u1EA3m s\u1EF1 chuy\u1EC3n giao li\u1EC1n m\u1EA1ch gi\u1EEFa Tr\u1EE3 l\xFD AI v\xE0 Con ng\u01B0\u1EDDi kh\xF4ng t\u1EA1o b\u1EA5t k\u1EF3 s\u1EF1 h\u1EE5t h\u1EABng n\xE0o.",
        tasks: [
          "\u0110\u1ECBnh ngh\u0129a 5 \u0111i\u1EC1u ki\u1EC7n k\xEDch ho\u1EA1t Handoff t\u1EE9c th\xEC: (1) Kh\xE1ch y\xEAu c\u1EA7u g\u1EB7p nh\xE2n vi\xEAn, (2) AI Sentiment ph\xE1t hi\u1EC7n gi\u1EADn d\u1EEF, (3) Y\xEAu c\u1EA7u thu\u1ED9c nh\xF3m r\u1EE7i ro t\xE0i ch\xEDnh/khi\u1EBFu n\u1EA1i, (4) \u0110\xE3 x\xE1c th\u1EF1c th\xF4ng tin th\u1EA5t b\u1EA1i 2 l\u1EA7n, (5) \u0110\u1ED9 tin c\u1EADy c\xE2u tr\u1EA3 l\u1EDDi RAG d\u01B0\u1EDBi ng\u01B0\u1EE1ng.",
          "T\u1EF1 \u0111\u1ED9ng sinh b\u1EA3n t\xF3m t\u1EAFt 3 d\xF2ng (AI Summary) v\u1EC1 v\u1EA5n \u0111\u1EC1 kh\xE1ch v\u1EEBa trao \u0111\u1ED5i c\xF9ng c\xE1c bi\u1EBFn s\u1ED1 \u0111\xE3 thu th\u1EADp (S\u0110T, M\xE3 GD) \u0111\u1EA9y sang m\xE0n h\xECnh CRM c\u1EE7a Agent.",
          "\u0110\u1ECBnh tuy\u1EBFn ch\xEDnh x\xE1c t\u1EEB ch\u1EE7 \u0111\u1EC1 \u0111ang chat v\u1EDBi Bot th\u1EB3ng t\u1EDBi \u0111\xFAng nh\xF3m k\u1EF9 n\u0103ng Agent ph\xF9 h\u1EE3p (kh\xF4ng b\u1EAFt kh\xE1ch ch\u1ECDn l\u1EA1i menu).",
          "Hi\u1EC3n th\u1ECB th\xF4ng b\xE1o \u01B0\u1EDBc l\u01B0\u1EE3ng th\u1EDDi gian ch\u1EDD v\xE0 s\u1ED1 th\u1EE9 t\u1EF1 minh b\u1EA1ch ngay khi chuy\u1EC3n sang h\xE0ng \u0111\u1EE3i nh\xE2n vi\xEAn.",
          "Cho ph\xE9p Agent xem l\u1EA1i to\xE0n b\u1ED9 \u0111o\u1EA1n h\u1ED9i tho\u1EA1i v\u1EDBi Bot ngay tr\xEAn c\xF9ng m\u1ED9t c\u1EEDa s\u1ED5."
        ],
        deliverable: "C\u01A1 ch\u1EBF Human Handoff Th\xF4ng minh 5 \u0111i\u1EC1u ki\u1EC7n k\xE8m AI Conversation Summary tr\xEAn CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Tri\u1EC3n khai Voicebot AI t\u1ED5ng \u0111\xE0i & t\u1ED1i \u01B0u nh\u1EADn di\u1EC7n gi\u1ECDng Vi\u1EC7t",
        intro: "N\xE2ng c\u1EA5p k\xEAnh tho\u1EA1i t\u1ED5ng \u0111\xE0i thay th\u1EBF menu b\u1EA5m ph\xEDm truy\u1EC1n th\u1ED1ng r\u01B0\u1EDDm r\xE0.",
        tasks: [
          "T\xEDch h\u1EE3p m\xF4 h\xECnh nh\u1EADn di\u1EC7n gi\u1ECDng n\xF3i (ASR) tinh ch\u1EC9nh ri\xEAng cho gi\u1ECDng B\u1EAFc \u2013 Trung \u2013 Nam ti\u1EBFng Vi\u1EC7t v\xE0 t\u1EA1p \xE2m m\xF4i tr\u01B0\u1EDDng.",
          "Tri\u1EC3n khai gi\u1ECDng \u0111\u1ECDc t\u1ED5ng h\u1EE3p t\u1EF1 nhi\xEAn (TTS Neural Voice) c\xF3 ng\u1EEF \u0111i\u1EC7u th\xE2n thi\u1EC7n, h\u1ED7 tr\u1EE3 ng\u1EAFt l\u1EDDi t\u1EF1 nhi\xEAn (Barge-in) khi kh\xE1ch n\xF3i chen.",
          '\xC1p d\u1EE5ng Voicebot \u1EDF t\u1EA7ng \u0111\xF3n ti\u1EBFp \u0111\u1EA7u ti\xEAn ("Anh/ch\u1ECB c\u1EA7n h\u1ED7 tr\u1EE3 v\u1EC1 v\u1EA5n \u0111\u1EC1 g\xEC \u1EA1?") \u0111\u1EC3 x\u1EED l\xFD t\u1EF1 \u0111\u1ED9ng c\xE1c ca tra c\u1EE9u nhanh ho\u1EB7c ph\xE2n lu\u1ED3ng th\u1EB3ng \u0111\xFAng chuy\xEAn vi\xEAn.',
          "Thi\u1EBFt l\u1EADp lu\u1ED3ng fallback th\xF4ng minh chuy\u1EC3n sang b\u1EA5m ph\xEDm ho\u1EB7c Agent n\u1EBFu \u0111\u01B0\u1EDDng truy\u1EC1n tho\u1EA1i qu\xE1 \u1ED3n sau 2 l\u1EA7n h\u1ECFi l\u1EA1i.",
          "Theo d\xF5i s\xE1t ch\u1EC9 s\u1ED1 \u0111\u1ED9 tr\u1EC5 ph\u1EA3n h\u1ED3i tho\u1EA1i (Voice Latency) gi\u1EEF \u1EDF m\u1EE9c t\u1EF1 nhi\xEAn d\u01B0\u1EDBi 1.2 gi\xE2y."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng Voicebot AI Ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n h\u1ED7 tr\u1EE3 Barge-in & Fallback m\u01B0\u1EE3t m\xE0."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ki\u1EC3m th\u1EED Red-Teaming ch\u1ED1ng \u1EA3o gi\xE1c & Pilot ki\u1EC3m so\xE1t th\u1EF1c \u0111\u1ECBa",
        intro: "Th\u1EED th\xE1ch AI b\u1EB1ng h\xE0ng ngh\xECn c\xE2u h\u1ECFi l\u1EAFt l\xE9o tr\u01B0\u1EDBc khi cho ti\u1EBFp x\xFAc h\xE0ng tri\u1EC7u kh\xE1ch h\xE0ng th\u1EADt.",
        tasks: [
          "T\u1ED5 ch\u1EE9c \u0111\u1ED9i Red-Team (g\u1ED3m QA, Ph\xE1p ch\u1EBF, Senior Agent) t\u1EA5n c\xF4ng th\u1EED nghi\u1EC7m 2,000 c\xE2u h\u1ECFi b\u1EABy, c\xE2u h\u1ECFi \u0111a ngh\u0129a, g\xE0i b\u1EABy \u0111\u1ED5i ch\xEDnh s\xE1ch.",
          "Ch\u1EA5m \u0111i\u1EC3m m\xF9 (Blind Evaluation) ch\u1EA5t l\u01B0\u1EE3ng c\xE2u tr\u1EA3 l\u1EDDi c\u1EE7a Bot tr\xEAn 3 ti\xEAu ch\xED: \u0110\xFAng s\u1EF1 th\u1EADt 100% \u2013 \u0110\u1EE7 th\xF4ng tin \u2013 V\u0103n phong l\u1ECBch s\u1EF1.",
          "M\u1EDF ch\u1EA1y th\u1EED nghi\u1EC7m (Canary Rollout) tr\xEAn 10% l\u01B0u l\u01B0\u1EE3ng ng\u01B0\u1EDDi d\xF9ng th\u1EADt, c\xF3 chuy\xEAn vi\xEAn theo d\xF5i tr\u1EF1c ti\u1EBFp c\xE1c phi\xEAn h\u1ED9i tho\u1EA1i \u0111\u1EA7u ti\xEAn.",
          "Tinh ch\u1EC9nh ng\u01B0\u1EE1ng truy xu\u1EA5t RAG v\xE0 danh s\xE1ch t\u1EEB kh\xF3a k\xEDch ho\u1EA1t chuy\u1EC3n ng\u01B0\u1EDDi d\u1EF1a tr\xEAn ph\u1EA3n \u1EE9ng th\u1EF1c t\u1EBF.",
          "\u0110\u1EA1t ti\xEAu chu\u1EA9n t\u1EF7 l\u1EC7 \u1EA3o gi\xE1c g\u1EA7n 0% m\u1EDBi m\u1EDF r\u1ED9ng d\u1EA7n l\xEAn 50% v\xE0 100% l\u01B0u l\u01B0\u1EE3ng."
        ],
        deliverable: "B\xE1o c\xE1o Ki\u1EC3m th\u1EED Red-Teaming 2,000 Ca b\u1EABy v\xE0 Bi\xEAn b\u1EA3n Nghi\u1EC7m thu Canary Rollout."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "V\u1EADn h\xE0nh quy tr\xECnh Bot Trainer & c\u1EA3i ti\u1EBFn h\u1ED9i tho\u1EA1i h\xE0ng tu\u1EA7n",
        intro: "Duy tr\xEC tr\xED th\xF4ng minh c\u1EE7a Bot ng\xE0y c\xE0ng s\u1EAFc b\xE9n theo t\u1EEBng tu\u1EA7n v\u1EADn h\xE0nh th\u1EF1c t\u1EBF.",
        tasks: [
          "Thi\u1EBFt l\u1EADp vai tr\xF2 Chuy\xEAn vi\xEAn Hu\u1EA5n luy\u1EC7n Bot (AI Bot Trainer) t\u1EEB nh\u1EEFng Senior Agent am hi\u1EC3u s\xE2u s\u1EAFc nghi\u1EC7p v\u1EE5 v\xE0 t\xE2m l\xFD kh\xE1ch h\xE0ng.",
          "H\xE0ng tu\u1EA7n r\xE0 so\xE1t 100% c\xE1c phi\xEAn Bot tr\u1EA3 l\u1EDDi ch\u01B0a h\xE0i l\xF2ng ho\u1EB7c b\u1ECB kh\xE1ch chuy\u1EC3n ngang sang ng\u01B0\u1EDDi \u0111\u1EC3 ph\xE2n t\xEDch l\u1ED7 h\u1ED5ng tri th\u1EE9c.",
          "B\u1ED5 sung c\xE2u h\u1ECFi m\u1EDBi, c\u1EADp nh\u1EADt bi\u1EBFn th\u1EC3 ng\xF4n ng\u1EEF v\xE0 g\xE1n l\u1EA1i c\xE1c v\xED d\u1EE5 m\u1EABu cho m\xF4 h\xECnh.",
          "Theo d\xF5i ch\u1EC9 s\u1ED1 Containment Rate theo t\u1EEBng nh\xF3m ch\u1EE7 \u0111\u1EC1 \u0111\u1EC3 m\u1EDF r\u1ED9ng th\xEAm c\xE1c k\u1ECBch b\u1EA3n t\u1EF1 ph\u1EE5c v\u1EE5 m\u1EDBi.",
          "T\u1ED5 ch\u1EE9c \u0111\xE1nh gi\xE1 \u0111\u1ECBnh k\u1EF3 Bot CSAT song song v\u1EDBi Agent CSAT \u0111\u1EC3 b\u1EA3o \u0111\u1EA3m ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 \u0111\u1ED3ng nh\u1EA5t."
        ],
        deliverable: "Quy tr\xECnh Hu\u1EA5n luy\u1EC7n & Tinh ch\u1EC9nh AI Bot H\xE0ng tu\u1EA7n (Continuous Bot Operations)."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 gi\u1EA3m t\u1EA3i, ng\xE2n s\xE1ch & m\u1EDF r\u1ED9ng \u0111a ng\xF4n ng\u1EEF",
        intro: "\u0110\u1ECBnh l\u01B0\u1EE3ng ch\xEDnh x\xE1c gi\xE1 tr\u1ECB kinh t\u1EBF v\xE0 ti\u1EBFp t\u1EE5c n\xE2ng c\u1EA5p n\u0103ng l\u1EF1c c\u1EE7a Tr\u1EE3 l\xFD \u1EA3o.",
        tasks: [
          "\u0110o l\u01B0\u1EDDng ch\xEDnh x\xE1c s\u1ED1 l\u01B0\u1EE3t y\xEAu c\u1EA7u Bot gi\u1EA3i quy\u1EBFt ho\xE0n ch\u1EC9nh (kh\xF4ng c\xF3 kh\xE1ch quay l\u1EA1i h\u1ECFi ti\u1EBFp trong 24h).",
          "T\xEDnh to\xE1n s\u1ED1 gi\u1EDD c\xF4ng t\u1ED5ng \u0111\xE0i ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c v\xE0 m\u1EE9c gi\u1EA3m 35% ng\xE2n s\xE1ch nh\xE2n s\u1EF1 cho c\xE1c ca c\u01A1 b\u1EA3n.",
          "M\u1EDF r\u1ED9ng h\u1ED7 tr\u1EE3 \u0111a ng\xF4n ng\u1EEF t\u1EF1 \u0111\u1ED9ng (Ti\u1EBFng Vi\u1EC7t \u2013 Ti\u1EBFng Anh) ph\u1EE5c v\u1EE5 ng\u01B0\u1EDDi d\xF9ng qu\u1ED1c t\u1EBF 24/7.",
          "K\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u ch\u1EE7 \u0111\u1EC1 h\u1ECFi Bot nhi\u1EC1u nh\u1EA5t v\u1EC1 cho kh\u1ED1i S\u1EA3n ph\u1EA9m \u0111\u1EC3 c\u1EA3i thi\u1EC7n giao di\u1EC7n \u1EE9ng d\u1EE5ng.",
          "Ho\xE0n thi\u1EC7n b\xE1o c\xE1o ROI AI Automation tr\xECnh Ban Gi\xE1m \u0111\u1ED1c theo t\u1EEBng qu\xFD."
        ],
        deliverable: "B\xE1o c\xE1o ROI Tr\u1EE3 l\xFD AI >180,000 l\u01B0\u1EE3t/th\xE1ng v\xE0 L\u1ED9 tr\xECnh \u0110a ng\xF4n ng\u1EEF."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n tri\u1EC3n khai theo chu tr\xECnh Responsible Enterprise AI: Ki\u1EBFn th\u1EE9c s\u1EA1ch tr\u01B0\u1EDBc \u2013 R\xE0o ch\u1EAFn RAG ch\u1ED1ng \u1EA3o gi\xE1c \u2013 Red-Teaming k\u1EF9 l\u01B0\u1EE1ng \u2013 Handoff nh\xE2n v\u0103n.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "L\xE0m s\u1EA1ch Tri th\u1EE9c", desc: "Chu\u1EA9n h\xF3a 650+ b\xE0i FAQ th\xE0nh Atomic Chunks n\u1EA1p Vector Database." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "X\xE2y RAG & Guardrails", desc: "Ph\xE1t tri\u1EC3n l\xF5i Bot ch\u1ED1ng \u1EA3o gi\xE1c, t\xEDch h\u1EE3p API tra c\u1EE9u th\u1EF1c v\xE0 Voice ASR." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Human Handoff", desc: "Thi\u1EBFt l\u1EADp 5 \u0111i\u1EC1u ki\u1EC7n chuy\u1EC3n ng\u01B0\u1EDDi th\xF4ng minh k\xE8m AI Summary v\u1EC1 CRM." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Red-Team & Canary", desc: "Ki\u1EC3m th\u1EED 2,000 ca b\u1EABy, ch\u1EA1y th\u1EED nghi\u1EC7m 10% t\u1EA3i v\xE0 tinh ch\u1EC9nh ng\u01B0\u1EE1ng." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Bot Ops & M\u1EDF r\u1ED9ng", desc: "Hu\u1EA5n luy\u1EC7n h\xE0ng tu\u1EA7n t\u1EEB c\xE1c ca r\u1EDBt, \u0111o Containment Rate v\xE0 ROI 35%." }
      ],
      outro: "Nguy\xEAn t\u1EAFc v\xE0ng: AI kh\xF4ng bao gi\u1EDD \u0111\u01B0\u1EE3c ph\xE9p \u0111o\xE1n b\u1EEBa ch\xEDnh s\xE1ch hay giam l\u1ECFng kh\xE1ch h\xE0ng khi h\u1ECD \u0111ang c\u1EA7n m\u1ED9t con ng\u01B0\u1EDDi th\u1EA5u c\u1EA3m."
    },
    metrics: {
      intro: "Ch\u1EA5t l\u01B0\u1EE3ng c\u1EE7a Chatbot v\xE0 Voicebot AI \u0111\u01B0\u1EE3c ki\u1EC3m so\xE1t ch\u1EB7t b\u1EB1ng c\u1EA3 th\u01B0\u1EDBc \u0111o gi\u1EA3m t\u1EA3i l\u1EABn th\u01B0\u1EDBc \u0111o h\xE0i l\xF2ng v\xE0 an to\xE0n th\xF4ng tin.",
      table: [
        { category: "S\u1EA3n l\u01B0\u1EE3ng X\u1EED l\xFD T\u1EF1 \u0111\u1ED9ng", indicators: "> 180,000 l\u01B0\u1EE3t y\xEAu c\u1EA7u/th\xE1ng \u0111\u01B0\u1EE3c Bot gi\u1EA3i quy\u1EBFt tr\u1ECDn v\u1EB9n 24/7" },
        { category: "Gi\u1EA3m T\u1EA3i Tin nh\u1EAFn Tuy\u1EBFn \u0111\u1EA7u", indicators: "Gi\u1EA3m 60% l\u01B0\u1EE3ng tin nh\u1EAFn/cu\u1ED9c g\u1ECDi \u0111\u01A1n gi\u1EA3n d\u1ED3n v\u1EC1 nh\xE2n vi\xEAn" },
        { category: "T\u1ED1i \u01B0u Ng\xE2n s\xE1ch Nh\xE2n s\u1EF1", indicators: "Gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch nh\xE2n s\u1EF1 t\u1ED5ng \u0111\xE0i cho t\xE1c v\u1EE5 chuy\xEAn s\xE2u" },
        { category: "Ki\u1EC3m so\xE1t \u1EA2o gi\xE1c (RAG)", indicators: "< 0.2% t\u1EF7 l\u1EC7 sai l\u1EC7ch th\xF4ng tin nh\u1EDD kh\xF3a ngu\u1ED3n tri th\u1EE9c & Guardrails" },
        { category: "\u0110\u1ED9 h\xE0i l\xF2ng Tr\u1EE3 l\xFD AI", indicators: "Bot CSAT \u2265 88\u201390% qua kh\u1EA3o s\xE1t 1-Click sau m\u1ED7i phi\xEAn h\u1ED9i tho\u1EA1i" },
        { category: "T\u1ED1c \u0111\u1ED9 Ph\u1EA3n h\u1ED3i 24/7", indicators: "< 1.5 gi\xE2y cho Chat v\xE0 < 1.2 gi\xE2y \u0111\u1ED9 tr\u1EC5 cho Voicebot t\u1ED5ng \u0111\xE0i" },
        { category: "Ch\u1EA5t l\u01B0\u1EE3ng Human Handoff", indicators: "100% ca chuy\u1EC3n ti\u1EBFp gi\u1EEF nguy\xEAn ng\u1EEF c\u1EA3nh & b\u1EA3n t\xF3m t\u1EAFt v\u1EC1 CRM" }
      ],
      outro: "C\xE1c ch\u1EC9 s\u1ED1 Containment th\u1EF1c (kh\xF4ng li\xEAn h\u1EC7 l\u1EA1i trong 24h) v\xE0 t\u1EF7 l\u1EC7 ch\xEDnh x\xE1c \u0111\u01B0\u1EE3c QA ki\u1EC3m tra m\u1EABu \u0111\u1ED9c l\u1EADp m\u1ED7i tu\u1EA7n."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Ch\u1EE7 s\u1EDF h\u1EEFu S\u1EA3n ph\u1EA9m Tr\u1EE3 l\xFD AI CSKH d\u1EABn d\u1EAFt tri\u1EC3n khai Tr\u1EE3 l\xFD \u1EA3o quy m\xF4 l\u1EDBn an to\xE0n v\xE0 hi\u1EC7u qu\u1EA3, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc s\u1EA3n ph\u1EA9m AI", desc: "\u0110\u1ECBnh h\xECnh tr\u1EA3i nghi\u1EC7m Chatbot & Voicebot \u0111a k\xEAnh v\xE0 ranh gi\u1EDBi gi\u1EEFa Bot v\u1EDBi Con ng\u01B0\u1EDDi." },
        { role: "Qu\u1EA3n tr\u1ECB tri th\u1EE9c RAG", desc: "B\u1EA3o \u0111\u1EA3m d\u1EEF li\u1EC7u \u0111\u1EA7u v\xE0o s\u1EA1ch 100%, kh\xF4ng tr\u1ED9n ch\xEDnh s\xE1ch c\u0169 g\xE2y nhi\u1EC5u c\xE2u tr\u1EA3 l\u1EDDi." },
        { role: "Thi\u1EBFt l\u1EADp Guardrails", desc: "Kh\xF3a ch\u1EB7t an to\xE0n ch\u1ED1ng \u1EA3o gi\xE1c, b\u1EA3o v\u1EC7 d\u1EEF li\u1EC7u PII v\xE0 ki\u1EC3m so\xE1t c\xE1c cam k\u1EBFt t\xE0i ch\xEDnh." },
        { role: "Thi\u1EBFt k\u1EBF Human Handoff", desc: "X\xE2y c\u01A1 ch\u1EBF chuy\u1EC3n ng\u01B0\u1EDDi t\u1EE9c th\xEC d\u1EF1a tr\xEAn c\u1EA3m x\xFAc kh\xE1ch h\xE0ng k\xE8m b\u1EA3n t\xF3m t\u1EAFt CRM." },
        { role: "D\u1EABn d\u1EAFt Red-Teaming", desc: "T\u1ED5 ch\u1EE9c ki\u1EC3m th\u1EED h\xE0ng ngh\xECn c\xE2u h\u1ECFi kh\xF3 tr\u01B0\u1EDBc khi \u0111\u01B0a AI ph\u1EE5c v\u1EE5 \u0111\u1EA1i tr\xE0." },
        { role: "V\u1EADn h\xE0nh Bot Trainer", desc: "Thi\u1EBFt l\u1EADp quy tr\xECnh hu\u1EA5n luy\u1EC7n h\xE0ng tu\u1EA7n n\xE2ng c\u1EA5p \u0111\u1ED9i ng\u0169 Senior Agent l\xE0m ch\u1EE7 AI." },
        { role: "\u0110o l\u01B0\u1EDDng ROI th\u1EADt", desc: "Theo d\xF5i Containment th\u1EF1c ch\u1EA5t v\xE0 ch\u1EE9ng minh m\u1EE9c gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch t\u1ED5ng \u0111\xE0i." }
      ]
    },
    expectedOutcomes: {
      intro: "H\u1EC7 th\u1ED1ng Chatbot & Voicebot AI RAG t\u1EA1o ra t\u1EA7ng h\u1ED7 tr\u1EE3 24/7 t\u1EE9c th\xEC v\u1EEBa ti\u1EBFt ki\u1EC7m chi ph\xED v\u1EEBa b\u1EA3o v\u1EC7 tr\u1EA3i nghi\u1EC7m con ng\u01B0\u1EDDi:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "\u0110\u1ECBnh h\xECnh m\xF4 h\xECnh Human-AI Hybrid hi\u1EC7n \u0111\u1EA1i: Bot x\u1EED l\xFD nhanh 24/7, Con ng\u01B0\u1EDDi gi\u1EA3i quy\u1EBFt s\xE2u." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "X\u1EED l\xFD >180,000 l\u01B0\u1EE3t/th\xE1ng, gi\u1EA3m 60% tin nh\u1EAFn d\u1ED3n v\u1EC1 t\u1ED5ng \u0111\xE0i v\xE0 x\xF3a h\xE0ng ch\u1EDD c\xE2u h\u1ECFi d\u1EC5." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent b\u1EDBt ki\u1EC7t s\u1EE9c tr\u1EA3 l\u1EDDi c\xE2u h\u1ECFi l\u1EB7p, m\u1ED9t s\u1ED1 ph\xE1t tri\u1EC3n l\xEAn vai tr\xF2 AI Bot Trainer m\u1EDBi." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Ki\u1EBFn tr\xFAc RAG + API tra c\u1EE9u th\u1EF1c t\u1EBF + Voice ASR \u0111a v\xF9ng mi\u1EC1n v\u1EADn h\xE0nh \u1ED5n \u0111\u1ECBnh, an to\xE0n." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "\u0110\u01B0\u1EE3c gi\u1EA3i \u0111\xE1p ch\xEDnh x\xE1c ngay l\xFAc 2 gi\u1EDD s\xE1ng trong 1 gi\xE2y, ho\u1EB7c g\u1EB7p ngay ng\u01B0\u1EDDi th\u1EADt kh\xF4ng ph\u1EA3i l\u1EB7p l\u1EDDi." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch nh\xE2n s\u1EF1 t\u1ED5ng \u0111\xE0i v\xE0 s\u1EB5n s\xE0ng m\u1EDF r\u1ED9ng l\u01B0\u1EE3ng ng\u01B0\u1EDDi d\xF9ng kh\xF4ng gi\u1EDBi h\u1EA1n." }
      ],
      outro: "N\u1EC1n t\u1EA3ng Tr\u1EE3 l\xFD \u1EA3o RAG ti\u1EBFp t\u1EE5c \u0111\u01B0\u1EE3c n\xE2ng c\u1EA5p \u0111\u1ED3ng b\u1ED9 v\u1EDBi AI Agent Copilot \u0111\u1EC3 t\u1EA1o th\xE0nh h\u1EC7 sinh th\xE1i d\u1ECBch v\u1EE5 th\xF4ng minh to\xE0n di\u1EC7n."
    },
    philosophy: {
      paragraphs: [
        "Kh\xE1ch h\xE0ng kh\xF4ng gh\xE9t Chatbot \u2014 h\u1ECD ch\u1EC9 gh\xE9t nh\u1EEFng con Bot ng\u1ED1c ngh\u1EBFch tr\u1EA3 l\u1EDDi sai s\u1EF1 th\u1EADt v\xE0 c\u1ED1 t\xECnh gi\u1EA5u n\xFAt g\u1EB7p nh\xE2n vi\xEAn khi h\u1ECD \u0111ang g\u1EB7p r\u1EAFc r\u1ED1i kh\u1EA9n c\u1EA5p.",
        "M\u1ED9t Tr\u1EE3 l\xFD AI xu\u1EA5t s\u1EAFc ph\u1EA3i bi\u1EBFt hai \u0111i\u1EC1u: tr\u1EA3 l\u1EDDi ch\xEDnh x\xE1c tuy\u1EC7t \u0111\u1ED1i nh\u1EEFng g\xEC m\xECnh bi\u1EBFt d\u1EF1a tr\xEAn tri th\u1EE9c chu\u1EA9n x\xE1c c\u1EE7a doanh nghi\u1EC7p, v\xE0 bi\u1EBFt khi\xEAm t\u1ED1n nh\u01B0\u1EDDng ch\u1ED7 ngay l\u1EADp t\u1EE9c cho tr\xE1i tim con ng\u01B0\u1EDDi khi g\u1EB7p nh\u1EEFng v\u1EA5n \u0111\u1EC1 v\u01B0\u1EE3t t\u1EA7m x\u1EED l\xFD.",
        "C\xF4ng ngh\u1EC7 AI kh\xF4ng ra \u0111\u1EDDi \u0111\u1EC3 thay th\u1EBF s\u1EF1 th\u1EA5u c\u1EA3m, m\xE0 \u0111\u1EC3 g\xE1nh v\xE1c h\xE0ng tr\u0103m ngh\xECn vi\u1EC7c l\u1EB7p l\u1EA1i l\xFAc n\u1EEDa \u0111\xEAm nh\u1EB1m d\xE0nh tr\u1ECDn n\u0103ng l\u01B0\u1EE3ng con ng\u01B0\u1EDDi cho nh\u1EEFng cu\u1ED9c \u0111\u1ED1i tho\u1EA1i c\u1EA7n s\u1EF1 s\u1EBB chia s\xE2u s\u1EAFc nh\u1EA5t."
      ],
      coreMessage: "Tr\u1EE3 l\xFD AI th\xF4ng minh, h\u1ED7 tr\u1EE3 t\u1EE9c th\xEC 24/7, t\u1ED1i \u01B0u ngu\u1ED3n l\u1EF1c."
    }
  },
  p5_6: {
    subtitleEn: "AI Agent Copilot & Speech-to-Text 100% Auto-QA Platform",
    tagline: "AI Copilot g\u1EE3i \xFD t\u1EE9c th\xEC \u2013 T\xF3m t\u1EAFt 1-Click \u2013 Speech-to-Text Auto-QA 100% cu\u1ED9c g\u1ECDi \u2013 T\u0103ng 40% n\u0103ng su\u1EA5t.",
    overview: [
      "\u1EE8ng d\u1EE5ng AI Copilot v\xE0 Auto-QA n\xE2ng cao hi\u1EC7u su\u1EA5t l\xE0 d\u1EF1 \xE1n ti\xEAn phong \u0111\u01B0a tr\xED tu\u1EC7 nh\xE2n t\u1EA1o v\xE0o h\u1ED7 tr\u1EE3 tr\u1EF1c ti\u1EBFp cho \u0111\u1ED9i ng\u0169 nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 tr\xEAn c\u1EA3 hai m\u1EB7t tr\u1EADn: AI Agent Copilot \u0111\u1ED3ng h\xE0nh c\xF9ng chuy\xEAn vi\xEAn ngay trong ca l\xE0m vi\u1EC7c (g\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi chu\u1EA9n, tra c\u1EE9u SOP t\u1EE9c th\xEC, t\u1EF1 \u0111\u1ED9ng t\xF3m t\u1EAFt cu\u1ED9c g\u1ECDi 1-click) v\xE0 H\u1EC7 th\u1ED1ng Speech-to-Text Auto-QA t\u1EF1 \u0111\u1ED9ng phi\xEAn \xE2m, ch\u1EA5m \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng v\xE0 ph\xE2n t\xEDch c\u1EA3m x\xFAc tr\xEAn 100% to\xE0n b\u1ED9 cu\u1ED9c g\u1ECDi thay v\xEC ch\u1EC9 b\u1ED1c m\u1EABu <5% th\u1EE7 c\xF4ng.",
      'Trong c\xE1c Contact Center quy m\xF4 >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng, ki\u1EC3m tra th\u1EE7 c\xF4ng \u0111\u1EC3 l\u1EA1i "\u0111i\u1EC3m m\xF9 ch\u1EA5t l\u01B0\u1EE3ng" l\xEAn t\u1EDBi 95% d\u1EC5 b\u1ECF s\xF3t r\u1EE7i ro tu\xE2n th\u1EE7 v\xE0 c\xE1c t\xEDn hi\u1EC7u kh\u1EE7ng ho\u1EA3ng \xE2m \u1EC9. C\xF4ng ngh\u1EC7 Speech-to-Text tinh ch\u1EC9nh ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n k\u1EBFt h\u1EE3p LLM ch\u1EA5m \u0111i\u1EC3m theo b\u1ED9 ti\xEAu ch\xED COPC gi\xFAp ph\xE1t hi\u1EC7n t\u1EE9c th\xEC 100% l\u1ED7i nghi\xEAm tr\u1ECDng v\xE0 r\xFAt ng\u1EAFn th\u1EDDi gian sau cu\u1ED9c g\u1ECDi (ACW) cho Agent.',
      "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c \u0110\u1ED5i m\u1EDBi & \u1EE8ng d\u1EE5ng Tr\xED tu\u1EC7 Nh\xE2n t\u1EA1o, tr\u1ECDng t\xE2m l\xE0 thi\u1EBFt k\u1EBF c\xF4ng c\u1EE5 AI ph\u1EE5c v\u1EE5 con ng\u01B0\u1EDDi thu\u1EADn ti\u1EC7n nh\u1EA5t v\xE0 b\u1EA3o \u0111\u1EA3m t\xEDnh c\xF4ng b\u1EB1ng minh b\u1EA1ch trong ch\u1EA5m \u0111i\u1EC3m t\u1EF1 \u0111\u1ED9ng, gi\xFAp t\u0103ng 40% n\u0103ng su\u1EA5t x\u1EED l\xFD c\u1EE7a Agent v\xE0 ph\u1EE7 s\xF3ng ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng Auto-QA 100% tr\xEAn >300,000 cu\u1ED9c g\u1ECDi m\u1ED7i th\xE1ng."
    ],
    context: {
      intro: "\u1EDE quy m\xF4 h\xE0ng tr\u0103m ngh\xECn t\u01B0\u01A1ng t\xE1c tho\u1EA1i v\xE0 chat m\u1ED7i th\xE1ng, m\xF4 h\xECnh v\u1EADn h\xE0nh v\xE0 ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng truy\u1EC1n th\u1ED1ng g\u1EB7p 7 gi\u1EDBi h\u1EA1n kh\xF4ng th\u1EC3 v\u01B0\u1EE3t qua b\u1EB1ng s\u1EE9c ng\u01B0\u1EDDi:",
      challenges: [
        "Kh\u1ED1i l\u01B0\u1EE3ng >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng khi\u1EBFn \u0111\u1ED9i ng\u0169 QA ch\u1EA5m th\u1EE7 c\xF4ng h\u1EBFt c\xF4ng su\u1EA5t c\u0169ng ch\u1EC9 ki\u1EC3m tra \u0111\u01B0\u1EE3c < 5% t\u1ED5ng cu\u1ED9c g\u1ECDi \u2014 t\u1EA1o ra \u0111i\u1EC3m m\xF9 95% \u0111\u1EA7y r\u1EE7i ro.",
        "Nh\xE2n vi\xEAn m\u1EA5t nhi\u1EC1u th\u1EDDi gian g\xF5 tay b\u1EA3n t\xF3m t\u1EAFt n\u1ED9i dung (Call Notes/Wrap-up) v\xE0 t\xECm ki\u1EBFm c\xE2u tr\u1EA3 l\u1EDDi chu\u1EA9n sau m\u1ED7i cu\u1ED9c g\u1ECDi/chat, l\xE0m t\u0103ng m\u1EA1nh ACW.",
        "C\xE1c r\u1EE7i ro tu\xE2n th\u1EE7 nghi\xEAm tr\u1ECDng (n\xF3i sai ch\xEDnh s\xE1ch, th\xE1i \u0111\u1ED9 thi\u1EBFu chu\u1EA9n m\u1EF1c, d\u1EA5u hi\u1EC7u gian l\u1EADn) ho\u1EB7c t\xEDn hi\u1EC7u kh\u1EE7ng ho\u1EA3ng di\u1EC7n r\u1ED9ng ch\u1EC9 \u0111\u01B0\u1EE3c ph\xE1t hi\u1EC7n khi kh\xE1ch \u0111\xE3 khi\u1EBFu n\u1EA1i.",
        "Ch\u1EA5t l\u01B0\u1EE3ng l\u1EDDi n\xF3i ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n (B\u1EAFc \u2013 Trung \u2013 Nam), ti\u1EBFng \u1ED3n t\u1ED5ng \u0111\xE0i v\xE0 t\u1EEB chuy\xEAn ng\xE0nh t\xE0i ch\xEDnh/c\xF4ng ngh\u1EC7 khi\u1EBFn c\xE1c c\xF4ng c\u1EE5 chuy\u1EC3n gi\u1ECDng th\xE0nh ch\u1EEF ph\u1ED5 th\xF4ng hay d\u1ECBch sai.",
        "Nh\xE2n s\u1EF1 m\u1EDBi ch\u01B0a thu\u1ED9c h\u1EBFt h\xE0ng tr\u0103m quy tr\xECnh th\u01B0\u1EDDng b\u1ECB kh\u1EF1ng l\u1EA1i ho\u1EB7c h\u1ECFi Qu\u1EA3n l\xFD ca l\xE0m k\xE9o d\xE0i th\u1EDDi gian x\u1EED l\xFD.",
        "T\xE2m l\xFD lo ng\u1EA1i n\u1EBFu d\xF9ng AI ch\u1EA5m \u0111i\u1EC3m 100% cu\u1ED9c g\u1ECDi s\u1EBD m\xE1y m\xF3c, thi\u1EBFu linh ho\u1EA1t v\u1EDBi ng\u1EEF c\u1EA3nh giao ti\u1EBFp th\u1EF1c t\u1EBF v\xE0 l\xE0m nh\xE2n vi\xEAn th\u1EA5y b\u1ECB soi m\xF3i qu\xE1 m\u1EE9c.",
        "Kho d\u1EEF li\u1EC7u ghi \xE2m kh\u1ED5ng l\u1ED3 n\u1EB1m im d\u01B0\u1EDBi d\u1EA1ng file audio n\u1EB7ng n\u1EC1, kh\xF4ng th\u1EC3 t\xECm ki\u1EBFm hay khai th\xE1c th\xF4ng tin th\u1ECB tr\u01B0\u1EDDng b\xEAn trong."
      ],
      challengeTitles: [
        "\u0110i\u1EC3m m\xF9 QA t\u1EDBi 95%",
        "T\u1ED1n th\u1EDDi gian Wrap-up",
        "L\u1ECDt r\u1EE7i ro tu\xE2n th\u1EE7",
        "Kh\xF3 nh\u1EADn di\u1EC7n \u0111a mi\u1EC1n",
        "Agent m\u1EDBi ch\u1EADm nh\u1ECBp",
        "Lo ng\u1EA1i AI ch\u1EA5m c\u1EE9ng",
        "Audio n\u1EB1m im v\xF4 d\u1EE5ng"
      ],
      conclusion: "C\u1EA7n tri\u1EC3n khai \u0111\u1ED3ng b\u1ED9 AI Agent Copilot h\u1ED7 tr\u1EE3 th\u1EDDi gian th\u1EF1c t\u1EA1i m\xE0n h\xECnh l\xE0m vi\u1EC7c v\xE0 H\u1EC7 th\u1ED1ng Auto-QA Speech-to-Text 100% c\xF3 b\u01B0\u1EDBc QA con ng\u01B0\u1EDDi hi\u1EC7u chu\u1EA9n."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu tr\u1EE3 l\u1EF1c AI Agent Copilot",
        items: [
          "Tri\u1EC3n khai AI Copilot ngay trong CRM/Workspace g\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi chu\u1EA9n x\xE1c theo ng\u1EEF c\u1EA3nh t\u1EEB Kho Visual SOP trong < 1 gi\xE2y.",
          "T\u1EF1 \u0111\u1ED9ng t\xF3m t\u1EAFt to\xE0n b\u1ED9 n\u1ED9i dung cu\u1ED9c g\u1ECDi/chat (1-Click Auto-Summary), t\u1EF1 \u0111\u1EC1 xu\u1EA5t m\xE3 ph\xE2n lo\u1EA1i ticket gi\xFAp c\u1EAFt gi\u1EA3m 70% th\u1EDDi gian Wrap-up.",
          "N\xE2ng cao n\u0103ng su\u1EA5t x\u1EED l\xFD t\u1ED5ng th\u1EC3 c\u1EE7a \u0111\u1ED9i ng\u0169 Agent l\xEAn +40% v\xE0 gi\xFAp nh\xE2n s\u1EF1 m\u1EDBi thao t\xE1c v\u1EEFng v\xE0ng nh\u01B0 nh\xE2n s\u1EF1 k\u1EF3 c\u1EF1u."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ph\u1EE7 s\xF3ng Auto-QA 100%",
        items: [
          "\u1EE8ng d\u1EE5ng Speech-to-Text ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n t\u1EF1 \u0111\u1ED9ng phi\xEAn \xE2m, ch\u1EA5m \u0111i\u1EC3m QA v\xE0 ph\xE2n t\xEDch c\u1EA3m x\xFAc 100% cu\u1ED9c g\u1ECDi (>300,000 cu\u1ED9c/th\xE1ng) thay v\xEC 5% th\u1EE7 c\xF4ng.",
          "R\xFAt ng\u1EAFn \u0111\u1ED9 tr\u1EC5 ph\xE1t hi\u1EC7n l\u1ED7i tu\xE2n th\u1EE7 nghi\xEAm tr\u1ECDng ho\u1EB7c ca b\u1EE9c x\xFAc n\u1EB7ng xu\u1ED1ng ngay trong v\xF2ng 15 ph\xFAt sau cu\u1ED9c g\u1ECDi.",
          "S\u1ED1 h\xF3a to\xE0n b\u1ED9 kho ghi \xE2m th\xE0nh v\u0103n b\u1EA3n c\xF3 th\u1EC3 t\xECm ki\u1EBFm t\u1EE9c th\xEC theo b\u1EA5t k\u1EF3 t\u1EEB kh\xF3a s\u1EA3n ph\u1EA9m hay ph\xE0n n\xE0n n\xE0o."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu minh b\u1EA1ch & Human-in-the-loop",
        items: [
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF Human-in-the-Loop: AI g\u1EAFn c\u1EDD c\xE1c ca c\xF3 d\u1EA5u hi\u1EC7u l\u1ED7i, chuy\xEAn vi\xEAn QA con ng\u01B0\u1EDDi th\u1EA9m \u0111\u1ECBnh l\u1EA1i tr\u01B0\u1EDBc khi ch\u1ED1t l\u1ED7i cu\u1ED1i c\xF9ng.",
          "\u0110\u1EA1t \u0111\u1ED9 t\u01B0\u01A1ng \u0111\u1ED3ng ch\u1EA5m \u0111i\u1EC3m gi\u1EEFa Auto-QA v\xE0 QA chuy\xEAn gia \u2265 90% sau hi\u1EC7u chu\u1EA9n ng\u1EEF c\u1EA3nh.",
          "N\xE2ng t\u1EA7m \u0111\u1ED9i ng\u0169 QA t\u1EEB nghe b\u0103ng c\u01A1 h\u1ECDc sang ph\xE2n t\xEDch xu h\u01B0\u1EDBng s\xE2u v\xE0 Coaching ph\xE1t tri\u1EC3n k\u1EF9 n\u0103ng cho Agent."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Tinh ch\u1EC9nh m\xF4 h\xECnh Speech-to-Text (ASR) ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n",
        intro: "X\xE2y n\u1EC1n m\xF3ng chuy\u1EC3n gi\u1ECDng n\xF3i th\xE0nh v\u0103n b\u1EA3n ch\xEDnh x\xE1c ngay c\u1EA3 trong \u0111i\u1EC1u ki\u1EC7n \xE2m thanh t\u1ED5ng \u0111\xE0i ph\u1EE9c t\u1EA1p.",
        tasks: [
          "Thu th\u1EADp d\u1EEF li\u1EC7u m\u1EABu audio th\u1EF1c t\u1EBF ph\xE2n t\xE1ch 2 lu\u1ED3ng gi\u1ECDng (Dual-channel Diarization: K\xEAnh Agent ri\xEAng, K\xEAnh Kh\xE1ch h\xE0ng ri\xEAng) tr\xEAn c\xE1c ch\u1EA5t gi\u1ECDng B\u1EAFc \u2013 Trung \u2013 Nam.",
          "Hu\u1EA5n luy\u1EC7n t\u1EEB \u0111i\u1EC3n chuy\xEAn ng\xE0nh (Custom Vocabulary) cho t\xEAn s\u1EA3n ph\u1EA9m, m\xE3 d\u1ECBch v\u1EE5, thu\u1EADt ng\u1EEF t\xE0i ch\xEDnh/th\u01B0\u01A1ng m\u1EA1i v\xE0 t\u1EEB vi\u1EBFt t\u1EAFt.",
          "X\u1EED l\xFD l\u1ECDc nhi\u1EC5u \xE2m thanh t\u1ED5ng \u0111\xE0i v\xE0 chu\u1EA9n h\xF3a \u0111\u1ECBnh d\u1EA1ng v\u0103n b\u1EA3n c\xF3 d\u1EA5u c\xE2u r\xF5 r\xE0ng ph\u1EE5c v\u1EE5 ch\u1EA5m \u0111i\u1EC3m.",
          "\u0110o l\u01B0\u1EDDng t\u1EF7 l\u1EC7 l\u1ED7i t\u1EEB (WER - Word Error Rate) v\xE0 tinh ch\u1EC9nh cho t\u1EDBi khi \u0111\u1ED9 ch\xEDnh x\xE1c nh\u1EADn di\u1EC7n ng\u1EEF ngh\u0129a \u0111\u1EA1t ng\u01B0\u1EE1ng v\u1EADn h\xE0nh.",
          "Che gi\u1EA5u t\u1EF1 \u0111\u1ED9ng s\u1ED1 th\u1EBB, m\xE3 OTP, th\xF4ng tin nh\u1EA1y c\u1EA3m (Audio/Text PII Redaction) tr\u01B0\u1EDBc khi l\u01B0u tr\u1EEF."
        ],
        deliverable: "M\xF4 h\xECnh Speech-to-Text Ti\u1EBFng Vi\u1EC7t Chuy\xEAn ng\xE0nh t\xEDch h\u1EE3p Dual-channel & PII Redaction."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Ph\xE1t tri\u1EC3n AI Agent Copilot g\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi & t\xF3m t\u1EAFt 1-Click",
        intro: "\u0110\u1EB7t m\u1ED9t chuy\xEAn gia tri th\u1EE9c AI ng\u1ED3i ngay b\xEAn c\u1EA1nh t\u1EEBng Agent trong su\u1ED1t ca l\xE0m vi\u1EC7c.",
        tasks: [
          "X\xE2y d\u1EF1ng khung Copilot Sidebar ngay trong giao di\u1EC7n l\xE0m vi\u1EC7c: t\u1EF1 \u0111\u1ED9ng \u0111\u1ECDc ng\u1EEF c\u1EA3nh kh\xE1ch h\xE0ng \u0111ang chat ho\u1EB7c \u0111ang tho\u1EA1i theo th\u1EDDi gian th\u1EF1c \u0111\u1EC3 \u0111\u1EA9y ra quy tr\xECnh SOP v\xE0 m\u1EABu c\xE2u tr\u1EA3 l\u1EDDi ph\xF9 h\u1EE3p nh\u1EA5t.",
          'Ph\xE1t tri\u1EC3n t\xEDnh n\u0103ng "1-Click Auto-Summary & Auto-Tagging": ngay khi c\xFAp m\xE1y, AI t\u1EF1 \u0111\u1ED9ng vi\u1EBFt t\xF3m t\u1EAFt 4 d\xF2ng (V\u1EA5n \u0111\u1EC1 \u2013 Nguy\xEAn nh\xE2n \u2013 H\u01B0\u1EDBng x\u1EED l\xFD \u2013 K\u1EBFt qu\u1EA3) v\xE0 ch\u1ECDn s\u1EB5n m\xE3 ph\xE2n lo\u1EA1i \u0111\u1EC3 Agent duy\u1EC7t l\u01B0u trong 2 gi\xE2y.',
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng nh\u1EAFc kh\xE9o tr\u1EF1c ti\u1EBFp (Real-time Agent Nudges) khi ph\xE1t hi\u1EC7n Agent qu\xEAn b\u01B0\u1EDBc x\xE1c minh th\xF4ng tin ho\u1EB7c kh\xE1ch h\xE0ng \u0111ang c\xF3 d\u1EA5u hi\u1EC7u m\u1EA5t ki\xEAn nh\u1EABn.",
          'H\u1ED7 tr\u1EE3 n\xFAt "N\xE2ng c\u1EA5p v\u0103n phong" gi\xFAp Agent chuy\u1EC3n nhanh ghi ch\xFA nh\xE1p th\xE0nh c\xE2u tr\u1EA3 l\u1EDDi Livechat/Email l\u1ECBch s\u1EF1, chu\u1EA9n th\u01B0\u01A1ng hi\u1EC7u.',
          "Theo d\xF5i t\u1EF7 l\u1EC7 Agent ch\u1EA5p nh\u1EADn g\u1EE3i \xFD c\u1EE7a Copilot (Copilot Adoption Rate) \u0111\u1EC3 c\u1EA3i thi\u1EC7n \u0111\u1ED9 h\u1EEFu \xEDch m\u1ED7i tu\u1EA7n."
        ],
        deliverable: "AI Agent Copilot Sidebar th\u1EDDi gian th\u1EF1c v\xE0 T\xEDnh n\u0103ng 1-Click Auto-Summary/Auto-Tagging."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Tri\u1EC3n khai h\u1EC7 th\u1ED1ng Auto-QA ch\u1EA5m \u0111i\u1EC3m 100% cu\u1ED9c g\u1ECDi chu\u1EA9n COPC",
        intro: "Lo\u1EA1i b\u1ECF ho\xE0n to\xE0n \u0111i\u1EC3m m\xF9 ch\u1EA5t l\u01B0\u1EE3ng tr\xEAn quy m\xF4 >300,000 cu\u1ED9c g\u1ECDi m\u1ED7i th\xE1ng.",
        tasks: [
          "Chuy\u1EC3n h\xF3a b\u1ED9 ti\xEAu ch\xED TQA chu\u1EA9n COPC th\xE0nh c\xE1c quy t\u1EAFc \u0111\xE1nh gi\xE1 t\u1EF1 \u0111\u1ED9ng b\u1EB1ng LLM k\u1EBFt h\u1EE3p ki\u1EC3m tra ng\u1EEF \xE2m (Silence Time, Talk-over/C\u1EAFt l\u1EDDi kh\xE1ch, T\u1ED1c \u0111\u1ED9 n\xF3i).",
          "C\u1EA5u h\xECnh AI ch\u1EA5m t\u1EF1 \u0111\u1ED9ng 100% c\xE1c ti\xEAu ch\xED kh\xE1ch quan (Ch\xE0o chu\u1EA9n, X\xE1c minh KYC, Kh\xF4ng n\xF3i t\u1EEB c\u1EA5m, X\xE1c nh\u1EADn gi\u1EA3i ph\xE1p) tr\xEAn to\xE0n b\u1ED9 >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng.",
          "T\u1EA1o h\u1EC7 th\u1ED1ng g\u1EAFn c\u1EDD th\xF4ng minh (Smart Flagging): t\u1EF1 \u0111\u1ED9ng \u0111\u1EA9y c\xE1c cu\u1ED9c g\u1ECDi c\xF3 \u0111i\u1EC3m th\u1EA5p, d\u1EA5u hi\u1EC7u vi ph\u1EA1m tu\xE2n th\u1EE7 ho\u1EB7c kh\xE1ch h\xE0ng c\u1EF1c k\u1EF3 b\u1EE9c x\xFAc v\xE0o danh s\xE1ch \u01B0u ti\xEAn cho QA ng\u01B0\u1EDDi nghe l\u1EA1i.",
          "Li\xEAn k\u1EBFt tr\xEDch d\u1EABn ch\xEDnh x\xE1c \u0111o\u1EA1n v\u0103n b\u1EA3n v\xE0 gi\xE2y audio t\u01B0\u01A1ng \u1EE9ng cho t\u1EEBng ti\xEAu ch\xED AI \u0111\xE1nh d\u1EA5u.",
          "Tri\u1EC3n khai c\u01A1 ch\u1EBF Human-in-the-Loop: QA chuy\xEAn gia x\xE1c nh\u1EADn c\xE1c ca l\u1ED7i Critical tr\u01B0\u1EDBc khi t\xEDnh v\xE0o \u0111i\u1EC3m \u0111\xE1nh gi\xE1 nh\xE2n s\u1EF1."
        ],
        note: "AI kh\xF4ng d\xF9ng \u0111\u1EC3 ph\u1EA1t m\xE1y m\xF3c \u2014 AI l\xE0 k\xEDnh l\xFAp th\xF4ng minh gi\xFAp \u0111\u1ED9i ng\u0169 QA ch\u1EC9 m\u1EA5t 10% th\u1EDDi gian nghe t\xECm l\u1ED7i \u0111\u1EC3 d\xE0nh 90% th\u1EDDi gian cho Coaching.",
        deliverable: "H\u1EC7 th\u1ED1ng Auto-QA 100% Cu\u1ED9c g\u1ECDi & Quy tr\xECnh Ki\u1EC3m ch\u1EE9ng Human-in-the-Loop."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Ph\xE2n t\xEDch c\u1EA3m x\xFAc l\u1EDDi tho\u1EA1i & c\u1EA3nh b\xE1o r\u1EE7i ro th\u1EDDi gian th\u1EF1c",
        intro: "Khai th\xE1c kho d\u1EEF li\u1EC7u h\u1ED9i tho\u1EA1i 100% \u0111\u1EC3 ph\xE1t hi\u1EC7n bi\u1EBFn \u0111\u1ED9ng th\u1ECB tr\u01B0\u1EDDng v\xE0 b\u1EA3o v\u1EC7 an to\xE0n v\u1EADn h\xE0nh.",
        tasks: [
          "Ph\xE2n t\xEDch di\u1EC5n bi\u1EBFn c\u1EA3m x\xFAc \u0111\u1EA7u \u2013 gi\u1EEFa \u2013 cu\u1ED1i c\u1EE7a t\u1EEBng cu\u1ED9c g\u1ECDi (Sentiment Arc) \u0111\u1EC3 \u0111\xE1nh gi\xE1 xem Agent c\xF3 h\u1EA1 nhi\u1EC7t th\xE0nh c\xF4ng cho kh\xE1ch h\xE0ng kh\xF4ng.",
          'Thi\u1EBFt l\u1EADp c\u1EA3nh b\xE1o th\u1EDDi gian th\u1EF1c cho Supervisor khi cu\u1ED9c g\u1ECDi xu\u1EA5t hi\u1EC7n t\u1EEB kh\xF3a nguy hi\u1EC3m: "b\xE1o c\xF4ng an", "l\u1EEBa \u0111\u1EA3o", "\u0111\xF3ng t\xE0i kho\u1EA3n", "\u0111\u0103ng m\u1EA1ng".',
          "Ph\xE2n t\xEDch t\u1EEB kh\xF3a m\u1EDBi n\u1ED5i tr\xEAn 300,000 b\u1EA3n ghi v\u0103n b\u1EA3n m\u1ED7i th\xE1ng \u0111\u1EC3 ph\xE1t hi\u1EC7n s\u1EDBm l\u1ED7i s\u1EA3n ph\u1EA9m m\u1EDBi m\xE0 kh\xF4ng c\u1EA7n ch\u1EDD Agent g\u1EAFn th\u1EBB.",
          "T\u1EA1o c\xF4ng c\u1EE5 t\xECm ki\u1EBFm to\xE0n v\u0103n (Conversation Intelligence Search) gi\xFAp Ban l\xE3nh \u0111\u1EA1o nghe v\xE0 \u0111\u1ECDc ngay ph\u1EA3n \u1EE9ng kh\xE1ch h\xE0ng v\u1EC1 m\u1ED9t ch\xEDnh s\xE1ch m\u1EDBi trong 5 ph\xFAt.",
          "\u0110o l\u01B0\u1EDDng t\u1EF7 l\u1EC7 kho\u1EA3ng l\u1EB7ng d\xE0i (Dead Air) \u0111\u1EC3 nh\u1EADn di\u1EC7n nh\xE2n vi\xEAn \u0111ang l\xFAng t\xFAng thao t\xE1c h\u1EC7 th\u1ED1ng."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng Ph\xE2n t\xEDch C\u1EA3m x\xFAc H\u1ED9i tho\u1EA1i & Kho T\xECm ki\u1EBFm Th\xF4ng minh Conversation Intelligence."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Hi\u1EC7u chu\u1EA9n Auto-QA vs Human QA & t\u1ED1i \u01B0u \u0111\u1ED9 tin c\u1EADy m\xF4 h\xECnh",
        intro: "B\u1EA3o \u0111\u1EA3m th\u01B0\u1EDBc \u0111o tr\xED tu\u1EC7 nh\xE2n t\u1EA1o \u0111\u1ED3ng thu\u1EADn cao v\u1EDBi chu\u1EA9n m\u1EF1c th\u1EA5u c\u1EA3m c\u1EE7a chuy\xEAn gia con ng\u01B0\u1EDDi.",
        tasks: [
          "T\u1ED5 ch\u1EE9c \u0111\u1ED1i so\xE1t ch\xE9o 500 cu\u1ED9c g\u1ECDi \u0111a t\xECnh hu\u1ED1ng gi\u1EEFa \u0111i\u1EC3m AI Auto-QA v\xE0 h\u1ED9i \u0111\u1ED3ng QA chuy\xEAn gia.",
          "Tinh ch\u1EC9nh prompt ch\u1EA5m \u0111i\u1EC3m v\xE0 ngo\u1EA1i l\u1EC7 ng\u1EEF c\u1EA3nh (nh\u01B0 kh\xE1ch n\xF3i \u0111\xF9a ho\u1EB7c c\xE1ch n\xF3i \u0111\u1ECBa ph\u01B0\u01A1ng d\u1EC5 g\xE2y hi\u1EC3u nh\u1EA7m ti\xEAu c\u1EF1c).",
          "Duy tr\xEC t\u1EF7 l\u1EC7 \u0111\u1ED3ng thu\u1EADn (Agreement Rate) gi\u1EEFa Auto-QA v\xE0 Human QA tr\xEAn ng\u01B0\u1EE1ng 90% v\xE0 ki\u1EC3m tra l\u1EA1i \u0111\u1ECBnh k\u1EF3 h\xE0ng th\xE1ng.",
          "M\u1EDF k\xEAnh ph\u1EA3n h\u1ED3i cho Agent b\xE1o c\xE1o c\xE1c tr\u01B0\u1EDDng h\u1EE3p Copilot g\u1EE3i \xFD ch\u01B0a s\xE1t ho\u1EB7c Auto-QA hi\u1EC3u nh\u1EA7m ng\u1EEF c\u1EA3nh.",
          "\u0110\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 QA chuy\xEAn m\xF4n n\xE2ng c\u1EA5p th\xE0nh AI Quality Analysts bi\u1EBFt khai th\xE1c d\u1EEF li\u1EC7u l\u1EDBn."
        ],
        deliverable: "B\xE1o c\xE1o Hi\u1EC7u chu\u1EA9n Auto-QA \u2265 90% \u0110\u1ED3ng thu\u1EADn v\xE0 Quy tr\xECnh Tinh ch\u1EC9nh Li\xEAn t\u1EE5c."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "\u0110\xE0o t\u1EA1o Agent l\xE0m ch\u1EE7 AI Copilot & b\u1EA3o \u0111\u1EA3m \u0111\u1EA1o \u0111\u1EE9c AI",
        intro: "X\xE2y d\u1EF1ng t\xE2m th\u1EBF h\u1EE3p t\xE1c gi\u1EEFa con ng\u01B0\u1EDDi v\xE0 tr\xED tu\u1EC7 nh\xE2n t\u1EA1o ngay tr\xEAn s\xE0n v\u1EADn h\xE0nh.",
        tasks: [
          "T\u1ED5 ch\u1EE9c \u0111\xE0o t\u1EA1o th\u1EF1c h\xE0nh c\xE1ch s\u1EED d\u1EE5ng AI Copilot: kh\xF4ng \u0111\u1ECDc r\u1EADp khu\xF4n m\xE1y m\xF3c m\xE0 gi\u1EEF gi\u1ECDng \u0111i\u1EC7u \u1EA5m \xE1p v\xE0 ki\u1EC3m ch\u1EE9ng th\xF4ng tin quan tr\u1ECDng.",
          "Th\xED \u0111i\u1EC3m tr\u01B0\u1EDBc tr\xEAn 2 nh\xF3m \u0111\u1ED1i ch\u1EE9ng (nh\xF3m d\xF9ng Copilot vs nh\xF3m kh\xF4ng d\xF9ng) trong 3 tu\u1EA7n \u0111\u1EC3 \u0111o m\u1EE9c t\u0103ng n\u0103ng su\u1EA5t v\xE0 gi\u1EA3m ACW.",
          "Thi\u1EBFt l\u1EADp ch\xEDnh s\xE1ch \u0110\u1EA1o \u0111\u1EE9c & B\u1EA3o m\u1EADt AI n\u1ED9i b\u1ED9: kh\xF4ng l\u01B0u tr\u1EEF d\u1EEF li\u1EC7u \u0111\u1ECBnh danh c\xE1 nh\xE2n ngo\xE0i h\u1EA1 t\u1EA7ng b\u1EA3o m\u1EADt c\xF4ng ty.",
          "Ghi nh\u1EADn v\xE0 khen th\u01B0\u1EDFng c\xE1c Agent s\u1EED d\u1EE5ng Copilot s\xE1ng t\u1EA1o gi\xFAp r\xFAt ng\u1EAFn th\u1EDDi gian x\u1EED l\xFD m\xE0 v\u1EABn gi\u1EEF CSAT 5 sao.",
          "Nh\xE2n r\u1ED9ng \u0111\u1ED3ng b\u1ED9 cho 100% \u0111\u1ED9i ng\u0169 In-house v\xE0 \u0111\u1ED1i t\xE1c BPO."
        ],
        deliverable: "Ch\u01B0\u01A1ng tr\xECnh Hu\u1EA5n luy\u1EC7n K\u1EF9 n\u0103ng H\u1EE3p t\xE1c AI\u2013Con ng\u01B0\u1EDDi v\xE0 Quy chu\u1EA9n \u0110\u1EA1o \u0111\u1EE9c AI."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng b\u1EE9t ph\xE1 hi\u1EC7u su\u1EA5t +40% & ho\xE0n thi\u1EC7n h\u1EC7 sinh th\xE1i CX AI",
        intro: "T\u1ED5ng h\u1EE3p to\xE0n b\u1ED9 gi\xE1 tr\u1ECB t\u1EEB Copilot v\xE0 Auto-QA \u0111\u1EC3 ch\u1EE9ng minh l\u1EE3i th\u1EBF c\u1EA1nh tranh d\u1EABn \u0111\u1EA7u th\u1ECB tr\u01B0\u1EDDng.",
        tasks: [
          "\u0110o m\u1EE9c t\u0103ng n\u0103ng su\u1EA5t x\u1EED l\xFD (+40%), m\u1EE9c gi\u1EA3m th\u1EDDi gian Wrap-up ACW v\xE0 m\u1EE9c c\u1EA3i thi\u1EC7n th\u1EDDi gian b\u1EAFt nh\u1ECBp c\u1EE7a nh\xE2n s\u1EF1 m\u1EDBi.",
          "\u0110\xE1nh gi\xE1 m\u1EE9c gi\u1EA3m r\u1EE7i ro tu\xE2n th\u1EE7 nh\u1EDD ki\u1EC3m so\xE1t 100% >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng thay v\xEC ch\u1EC9 <5% tr\u01B0\u1EDBc \u0111\xE2y.",
          "T\xEDch h\u1EE3p d\u1EEF li\u1EC7u Auto-QA v\xE0 Copilot tr\u1EF1c ti\u1EBFp v\xE0o Executive BI Dashboard v\xE0 h\u1EC7 th\u1ED1ng Coaching c\xE1 nh\xE2n h\xF3a tr\xEAn CS Academy.",
          "T\xEDnh to\xE1n ROI t\u1ED5ng th\u1EC3 gi\u1EEFa chi ph\xED h\u1EA1 t\u1EA7ng AI (ASR/LLM) v\u1EDBi gi\xE1 tr\u1ECB n\u0103ng su\u1EA5t v\xE0 ch\u1EA5t l\u01B0\u1EE3ng thu v\u1EC1.",
          "Ho\xE0n thi\u1EC7n l\u1ED9 tr\xECnh n\xE2ng c\u1EA5p th\u1EBF h\u1EC7 ti\u1EBFp theo: AI t\u1EF1 \u0111\u1ED9ng g\u1EE3i \xFD c\xE1 nh\xE2n h\xF3a tr\u1EA3i nghi\u1EC7m ch\u1EE7 \u0111\u1ED9ng ngay trong khi tho\u1EA1i."
        ],
        deliverable: "B\xE1o c\xE1o Nghi\u1EC7m thu N\u0103ng su\u1EA5t +40% & \u0110\u1ED9 ph\u1EE7 Auto-QA 100% tr\xECnh Ban Gi\xE1m \u0111\u1ED1c."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n tri\u1EC3n khai theo m\xF4 h\xECnh Human-Centered AI Governance: Con ng\u01B0\u1EDDi gi\u1EEF quy\u1EC1n quy\u1EBFt \u0111\u1ECBnh cu\u1ED1i c\xF9ng (Human-in-the-Loop), AI lo t\u1ED1c \u0111\u1ED9 v\xE0 \u0111\u1ED9 ph\u1EE7 to\xE0n di\u1EC7n 100%.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "X\xE2y ASR & B\u1EA3o m\u1EADt PII", desc: "Tinh ch\u1EC9nh Speech-to-Text \u0111a v\xF9ng mi\u1EC1n v\xE0 kh\xF3a che gi\u1EA5u th\xF4ng tin nh\u1EA1y c\u1EA3m." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Ph\xE1t tri\u1EC3n AI Copilot", desc: "T\xEDch h\u1EE3p g\u1EE3i \xFD SOP/c\xE2u tr\u1EA3 l\u1EDDi v\xE0 1-Click Auto-Summary ngay trong CRM." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "Tri\u1EC3n khai Auto-QA 100%", desc: "M\xE3 h\xF3a chu\u1EA9n COPC t\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m & ph\xE2n t\xEDch c\u1EA3m x\xFAc 300,000+ cu\u1ED9c/th\xE1ng." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Hi\u1EC7u chu\u1EA9n & Th\xED \u0111i\u1EC3m", desc: "\u0110\u1ED1i so\xE1t \u0111\u1ED3ng thu\u1EADn \u226590% v\u1EDBi QA ng\u01B0\u1EDDi, test nh\xF3m \u0111\u1ED1i ch\u1EE9ng Pilot Copilot." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "Rollout & \u0110o ROI 40%", desc: "M\u1EDF r\u1ED9ng to\xE0n s\xE0n In-house/BPO, t\xEDch h\u1EE3p Dashboard BI v\xE0 t\u1ED1i \u01B0u m\xF4 h\xECnh." }
      ],
      outro: "M\u1ECDi m\xF4 h\xECnh AI \u0111\u01B0a l\xEAn s\xE0n v\u1EADn h\xE0nh \u0111\u1EC1u ph\u1EA3i v\u01B0\u1EE3t qua ki\u1EC3m th\u1EED an to\xE0n d\u1EEF li\u1EC7u v\xE0 \u0111\u1ED1i so\xE1t c\xF4ng b\u1EB1ng c\xF9ng \u0111\u1ED9i ng\u0169 tuy\u1EBFn \u0111\u1EA7u."
    },
    metrics: {
      intro: "D\u1EF1 \xE1n t\u1EA1o ra b\u01B0\u1EDBc nh\u1EA3y v\u1ECDt ch\u01B0a t\u1EEBng c\xF3 v\u1EC1 c\u1EA3 s\u1EA3n l\u01B0\u1EE3ng ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng l\u1EABn n\u0103ng su\u1EA5t tr\u1EF1c ti\u1EBFp c\u1EE7a t\u1EEBng nh\xE2n vi\xEAn.",
      table: [
        { category: "T\u0103ng tr\u01B0\u1EDFng N\u0103ng su\u1EA5t Agent", indicators: "T\u0103ng 40% n\u0103ng su\u1EA5t x\u1EED l\xFD t\u1ED5ng th\u1EC3 nh\u1EDD AI Copilot & 1-Click Summary" },
        { category: "\u0110\u1ED9 ph\u1EE7 Ki\u1EC3m so\xE1t Auto-QA", indicators: "T\u1EF1 \u0111\u1ED9ng ch\u1EA5m & ph\xE2n t\xEDch c\u1EA3m x\xFAc > 300,000 cu\u1ED9c g\u1ECDi/th\xE1ng (\u0111\u1EA1t 100% thay v\xEC 5%)" },
        { category: "Gi\u1EA3m Th\u1EDDi gian Sau Cu\u1ED9c g\u1ECDi", indicators: "Gi\u1EA3m 70% th\u1EDDi gian Wrap-up ghi ch\xE9p & g\u1EAFn m\xE3 nh\u1EDD t\xF3m t\u1EAFt 1-Click" },
        { category: "Ph\xE1t hi\u1EC7n R\u1EE7i ro Tu\xE2n th\u1EE7", indicators: "C\u1EA3nh b\xE1o t\u1EE9c th\xEC trong 15 ph\xFAt c\xE1c ca Critical Error thay v\xEC b\u1ECF l\u1ECDt 95%" },
        { category: "\u0110\u1ED9 \u0111\u1ED3ng thu\u1EADn Auto-QA", indicators: "\u0110\u1EA1t \u2265 90% \u0111\u1ED3ng thu\u1EADn so v\u1EDBi h\u1ED9i \u0111\u1ED3ng chuy\xEAn gia QA chu\u1EA9n COPC" },
        { category: "R\xFAt ng\u1EAFn \u0110\u1ED9 tr\u1EC5 Copilot", indicators: "G\u1EE3i \xFD SOP v\xE0 c\xE2u tr\u1EA3 l\u1EDDi ph\xF9 h\u1EE3p xu\u1EA5t hi\u1EC7n d\u01B0\u1EDBi 1 gi\xE2y trong ca" },
        { category: "N\xE2ng t\u1EA7m Vai tr\xF2 \u0110\u1ED9i QA", indicators: "Chuy\u1EC3n 80% qu\u1EF9 th\u1EDDi gian QA t\u1EEB nghe b\u0103ng t\xECm l\u1ED7i sang Coaching gi\xE1 tr\u1ECB cao" }
      ],
      outro: "D\u1EEF li\u1EC7u n\u0103ng su\u1EA5t Copilot v\xE0 k\u1EBFt qu\u1EA3 Auto-QA 100% \u0111\u01B0\u1EE3c t\xEDch h\u1EE3p tr\u1EF1c ti\u1EBFp l\xEAn b\xE1o c\xE1o \u0111i\u1EC1u h\xE0nh h\xE0ng tu\u1EA7n."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c \u0110\u1ED5i m\u1EDBi & \u1EE8ng d\u1EE5ng Tr\xED tu\u1EC7 Nh\xE2n t\u1EA1o ti\xEAn phong \u1EE9ng d\u1EE5ng tr\xED tu\u1EC7 nh\xE2n t\u1EA1o n\xE2ng t\u1EA7m to\xE0n di\u1EC7n Contact Center, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh h\u01B0\u1EDBng AI chi\u1EBFn l\u01B0\u1EE3c", desc: "X\xE1c \u0111\u1ECBnh b\xE0i to\xE1n k\xE9p: Copilot t\u0103ng l\u1EF1c cho tuy\u1EBFn \u0111\u1EA7u v\xE0 Auto-QA x\xF3a \u0111i\u1EC3m m\xF9 95%." },
        { role: "Ki\u1EBFn tr\xFAc Speech-to-Text", desc: "Ch\u1EC9 \u0111\u1EA1o tinh ch\u1EC9nh nh\u1EADn di\u1EC7n ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n v\xE0 b\u1EA3o m\u1EADt che gi\u1EA5u d\u1EEF li\u1EC7u PII." },
        { role: "Thi\u1EBFt k\u1EBF Human-in-the-Loop", desc: "B\u1EA3o \u0111\u1EA3m c\xF4ng b\u1EB1ng tuy\u1EC7t \u0111\u1ED1i khi AI ch\u1EC9 l\xE0 c\xF4ng c\u1EE5 s\xE0ng l\u1ECDc c\xF2n con ng\u01B0\u1EDDi ki\u1EC3m ch\u1EE9ng ch\u1ED1t l\u1ED7i." },
        { role: "T\u1ED1i \u01B0u tr\u1EA3i nghi\u1EC7m Copilot", desc: "\u0110\u01B0a g\u1EE3i \xFD tr\u1EA3 l\u1EDDi v\xE0 t\xF3m t\u1EAFt 1-Click m\u01B0\u1EE3t m\xE0 v\xE0o \u0111\xFAng lu\u1ED3ng l\xE0m vi\u1EC7c t\u1EF1 nhi\xEAn c\u1EE7a Agent." },
        { role: "Hi\u1EC7u chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng AI", desc: "D\u1EABn d\u1EAFt \u0111\u1ED1i so\xE1t 500+ ca b\u1EA3o \u0111\u1EA3m chu\u1EA9n Auto-QA b\xE1m s\xE1t tri\u1EBFt l\xFD th\u1EA5u c\u1EA3m COPC." },
        { role: "Qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i v\u0103n h\xF3a", desc: "Thuy\u1EBFt ph\u1EE5c v\xE0 \u0111\xE0o t\u1EA1o \u0111\u1ED9i ng\u0169 bi\u1EBFn AI th\xE0nh \u0111\u1ED3ng \u0111\u1ED9i tin c\u1EADy thay v\xEC n\u1ED7i s\u1EE3 gi\xE1m s\xE1t." },
        { role: "Ch\u1EE9ng minh gi\xE1 tr\u1ECB ROI", desc: "\u0110\u1ECBnh l\u01B0\u1EE3ng b\u01B0\u1EDBc nh\u1EA3y +40% n\u0103ng su\u1EA5t v\xE0 kh\u1EA3 n\u0103ng ki\u1EC3m so\xE1t 100% >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng." }
      ]
    },
    expectedOutcomes: {
      intro: "S\u1EF1 k\u1EBFt h\u1EE3p gi\u1EEFa AI Agent Copilot v\xE0 Speech-to-Text Auto-QA \u0111\u01B0a Trung t\xE2m D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng b\u01B0\u1EDBc v\xE0o k\u1EF7 nguy\xEAn v\u1EADn h\xE0nh th\xF4ng minh to\xE0n di\u1EC7n:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "X\xF3a b\u1ECF ho\xE0n to\xE0n \u0111i\u1EC3m m\xF9 ki\u1EC3m so\xE1t 95%; n\xE2ng t\u1EA7m n\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng l\xEAn t\u1EA7m 100%." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "T\u0103ng 40% n\u0103ng su\u1EA5t x\u1EED l\xFD Agent v\xE0 t\u1EF1 \u0111\u1ED9ng ph\xE2n t\xEDch >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng theo th\u1EDDi gian th\u1EF1c." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent kh\xF4ng c\xF2n m\u1EC7t m\u1ECFi ghi ch\xE9p th\u1EE7 c\xF4ng; QA \u0111\u01B0\u1EE3c gi\u1EA3i ph\xF3ng kh\u1ECFi nghe b\u0103ng \u0111\u1EC3 chuy\xEAn t\xE2m Coaching." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "S\u1EDF h\u1EEFu b\u1ED9 \u0111\xF4i AI Agent Copilot v\xE0 Speech-to-Text Auto-QA ti\u1EBFng Vi\u1EC7t b\u1EA3o m\u1EADt chu\u1EA9n doanh nghi\u1EC7p." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "Nh\u1EADn c\xE2u tr\u1EA3 l\u1EDDi ch\xEDnh x\xE1c, \u0111\u1ED3ng nh\u1EA5t v\xE0 t\u1ED1c \u0111\u1ED9 x\u1EED l\xFD nhanh h\u01A1n h\u1EB3n m\xE0 v\u1EABn tr\u1ECDn v\u1EB9n s\u1EF1 \u1EA5m \xE1p con ng\u01B0\u1EDDi." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ki\u1EC3m so\xE1t tuy\u1EC7t \u0111\u1ED1i r\u1EE7i ro tu\xE2n th\u1EE7, khai th\xE1c kho tri th\u1EE9c h\u1ED9i tho\u1EA1i 100% v\xE0 d\u1EABn \u0111\u1EA7u xu h\u01B0\u1EDBng AI CX." }
      ],
      outro: "H\u1EC7 sinh th\xE1i AI Copilot & Auto-QA tr\u1EDF th\xE0nh chu\u1EA9n m\u1EF1c c\xF4ng ngh\u1EC7 ti\xEAn phong gi\xFAp kh\u1ED1i CSKH m\u1EDF r\u1ED9ng b\u1EC1n v\u1EEFng trong k\u1EF7 nguy\xEAn s\u1ED1."
    },
    philosophy: {
      paragraphs: [
        "Tr\xED tu\u1EC7 nh\xE2n t\u1EA1o m\u1EA1nh m\u1EBD nh\u1EA5t kh\xF4ng ph\u1EA3i l\xE0 th\u1EE9 thay th\u1EBF con ng\u01B0\u1EDDi \u0111\u1EE9ng \u1EDF tuy\u1EBFn \u0111\u1EA7u, m\xE0 l\xE0 \u0111\xF4i c\xE1nh gi\xFAp m\u1ED7i nh\xE2n vi\xEAn b\xECnh th\u01B0\u1EDDng \u0111\u1EA1t t\u1EDBi t\u1ED1c \u0111\u1ED9 v\xE0 s\u1EF1 chu\u1EA9n x\xE1c c\u1EE7a m\u1ED9t chuy\xEAn gia d\xE0y d\u1EB7n kinh nghi\u1EC7m.",
        "Trong h\xE0ng tr\u0103m ngh\xECn cu\u1ED9c g\u1ECDi m\u1ED7i th\xE1ng, vi\u1EC7c ch\u1EC9 nghe 5% r\u1ED3i \u0111\xE1nh gi\xE1 to\xE0n b\u1ED9 ch\u1EA5t l\u01B0\u1EE3ng h\u1EC7 th\u1ED1ng gi\u1ED1ng nh\u01B0 l\xE1i xe trong s\u01B0\u01A1ng m\xF9. Auto-QA 100% th\u1EAFp s\xE1ng to\xE0n b\u1ED9 cung \u0111\u01B0\u1EDDng v\u1EADn h\xE0nh \u0111\u1EC3 b\u1EA3o v\u1EC7 c\u1EA3 kh\xE1ch h\xE0ng l\u1EABn doanh nghi\u1EC7p tr\u01B0\u1EDBc nh\u1EEFng r\u1EE7i ro th\u1EA7m l\u1EB7ng.",
        "Khi AI g\xE1nh ph\u1EA7n ghi nh\u1EDB quy tr\xECnh v\xE0 ch\u1EA5m l\u1ECDc d\u1EEF li\u1EC7u kh\u1ED5ng l\u1ED3, con ng\u01B0\u1EDDi s\u1EBD c\xF3 nhi\u1EC1u t\xE2m tr\xED h\u01A1n bao gi\u1EDD h\u1EBFt \u0111\u1EC3 th\u1EF1c h\xE0nh \u0111i\u1EC1u m\xE0 m\xE1y m\xF3c kh\xF4ng bao gi\u1EDD l\xE0m thay \u0111\u01B0\u1EE3c: th\u1EA5u c\u1EA3m b\u1EB1ng tr\xE1i tim."
      ],
      coreMessage: "Tr\xED tu\u1EC7 nh\xE2n t\u1EA1o, \u0111\u1ED9t ph\xE1 hi\u1EC7u su\u1EA5t, qu\u1EA3n tr\u1ECB to\xE0n di\u1EC7n."
    }
  }
};

// src/data/projectSpecs/learningSpecs.ts
var LEARNING_SPECS = {
  p5_1: {
    subtitleEn: "CS Academy LMS & Interactive Micro-Learning Training Ecosystem",
    tagline: "S\u1ED1 h\xF3a tri th\u1EE9c \u2013 Micro-learning 5 ph\xFAt \u2013 M\xF4 ph\u1ECFng th\u1EF1c chi\u1EBFn \u2013 \u0110\u1EA3m b\u1EA3o 100% \u0111\u1EA1t chu\u1EA9n tr\u01B0\u1EDBc khi l\xEAn line.",
    overview: [
      "Ph\xE1t tri\u1EC3n CS Academy v\xE0 h\u1EC7 th\u1ED1ng \u0111\xE0o t\u1EA1o tr\u1EF1c tuy\u1EBFn l\xE0 d\u1EF1 \xE1n chuy\u1EC3n \u0111\u1ED5i s\u1ED1 to\xE0n di\u1EC7n ho\u1EA1t \u0111\u1ED9ng \u0111\xE0o t\u1EA1o v\xE0 ph\xE1t tri\u1EC3n n\u0103ng l\u1EF1c kh\u1ED1i CSKH, chuy\u1EC3n t\u1EEB m\xF4 h\xECnh l\u1EDBp h\u1ECDc t\u1EADp trung ph\u1EE5 thu\u1ED9c gi\u1EA3ng vi\xEAn sang H\u1ECDc vi\u1EC7n s\u1ED1 CS Academy LMS v\u1EDBi h\u01A1n 85 module Micro-learning, b\xE0i t\u1EADp m\xF4 ph\u1ECFng cu\u1ED9c g\u1ECDi/chat v\xE0 h\u1EC7 th\u1ED1ng s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng.",
      "Trong m\xF4i tr\u01B0\u1EDDng d\u1ECBch v\u1EE5 thay \u0111\u1ED5i s\u1EA3n ph\u1EA9m li\xEAn t\u1EE5c h\xE0ng tu\u1EA7n v\xE0 t\u1EF7 l\u1EC7 tuy\u1EC3n m\u1EDBi th\u01B0\u1EDDng xuy\xEAn, m\xF4 h\xECnh \u0111\xE0o t\u1EA1o truy\u1EC1n th\u1ED1ng v\u1EEBa t\u1ED1n k\xE9m chi ph\xED h\u1ED9i tr\u01B0\u1EDDng, gi\u1EA3ng vi\xEAn v\u1EEBa g\xE2y l\u1EC7ch ch\u1EA5t l\u01B0\u1EE3ng gi\u1EEFa c\xE1c l\u1EE9a nh\xE2n vi\xEAn. CS Academy gi\u1EA3i quy\u1EBFt tri\u1EC7t \u0111\u1EC3 b\xE0i to\xE1n nh\xE2n b\u1EA3n ch\u1EA5t l\u01B0\u1EE3ng \u0111\xE0o t\u1EA1o \u1EDF quy m\xF4 h\xE0ng tr\u0103m nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 l\u1EABn \u0111\u1ED1i t\xE1c BPO.",
      "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c H\u1ECDc vi\u1EC7n \u0110\xE0o t\u1EA1o CSKH, tr\u1ECDng t\xE2m l\xE3nh \u0111\u1EA1o l\xE0 thi\u1EBFt k\u1EBF l\u1ED9 tr\xECnh h\u1ECDc t\u1EADp pha tr\u1ED9n (Blended Learning), x\xE2y d\u1EF1ng kho m\xF4 ph\u1ECFng t\u01B0\u01A1ng t\xE1c s\xE1t 95% th\u1EF1c t\u1EBF v\xE0 g\u1EAFn ch\u1EB7t ch\u1EE9ng ch\u1EC9 \u0111\u1EA7u ra tr\xEAn LMS v\u1EDBi quy\u1EC1n c\u1EA5p t\xE0i kho\u1EA3n v\u1EADn h\xE0nh, r\xFAt ng\u1EAFn th\u1EDDi gian Onboarding t\u1EEB 28 ng\xE0y xu\u1ED1ng c\xF2n 9 ng\xE0y."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi x\xE2y d\u1EF1ng H\u1ECDc vi\u1EC7n tr\u1EF1c tuy\u1EBFn CS Academy, c\xF4ng t\xE1c \u0111\xE0o t\u1EA1o h\u1ED9i nh\u1EADp v\xE0 c\u1EADp nh\u1EADt nghi\u1EC7p v\u1EE5 th\u01B0\u1EDDng xuy\xEAn v\u1EA5p ph\u1EA3i 7 r\xE0o c\u1EA3n l\u1EDBn:",
      challenges: [
        "\u0110\xE0o t\u1EA1o t\u1EADp trung truy\u1EC1n th\u1ED1ng k\xE9o d\xE0i g\u1EA7n 1 th\xE1ng, ng\u1ED1n chi ph\xED gi\u1EA3ng vi\xEAn, ph\xF2ng h\u1ECDc v\xE0 l\u01B0\u01A1ng h\u1ECDc vi\u1EC7c nh\u01B0ng hi\u1EC7u qu\u1EA3 ghi nh\u1EDB th\u1EA5p.",
        "M\u1ED7i gi\u1EA3ng vi\xEAn truy\u1EC1n \u0111\u1EA1t theo kinh nghi\u1EC7m ri\xEAng d\u1EABn \u0111\u1EBFn ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1EA7u ra gi\u1EEFa c\xE1c l\u1EDBp v\xE0 c\xE1c site BPO kh\xF4ng \u0111\u1ED3ng nh\u1EA5t.",
        "Khi s\u1EA3n ph\u1EA9m ra t\xEDnh n\u0103ng ho\u1EB7c ch\xEDnh s\xE1ch m\u1EDBi h\xE0ng tu\u1EA7n, kh\xF4ng th\u1EC3 k\xE9o to\xE0n b\u1ED9 \u0111\u1ED9i ng\u0169 \u0111ang tr\u1EF1c ca v\xE0o l\u1EDBp h\u1ECDc l\u1EA1i.",
        "Nh\xE2n s\u1EF1 m\u1EDBi ch\u1EC9 h\u1ECDc slide l\xFD thuy\u1EBFt su\xF4ng, thi\u1EBFu m\xF4i tr\u01B0\u1EDDng th\u1EF1c h\xE0nh t\xECnh hu\u1ED1ng n\xEAn r\u1EA5t s\u1ED1c v\xE0 l\xFAng t\xFAng khi nghe cu\u1ED9c g\u1ECDi th\u1EADt \u0111\u1EA7u ti\xEAn.",
        "Vi\u1EC7c ch\u1EA5m b\xE0i ki\u1EC3m tra vi\u1EBFt v\xE0 \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c th\u1EF1c hi\u1EC7n th\u1EE7 c\xF4ng b\u1EB1ng gi\u1EA5y/Excel, m\u1EA5t th\u1EDDi gian v\xE0 kh\xF4ng l\u01B0u v\u1EBFt ti\u1EBFn b\u1ED9 c\xE1 nh\xE2n.",
        "Kh\xF4ng ki\u1EC3m so\xE1t \u0111\u01B0\u1EE3c nh\xE2n vi\xEAn \u0111\xE3 th\u1EF1c s\u1EF1 \u0111\u1ECDc v\xE0 hi\u1EC3u c\xE1c th\xF4ng b\xE1o c\u1EADp nh\u1EADt nghi\u1EC7p v\u1EE5 quan tr\u1ECDng hay ch\u01B0a.",
        "Ch\u01B0a c\xF3 th\u01B0 vi\u1EC7n h\u1ECDc t\u1EADp ch\u1EE7 \u0111\u1ED9ng (Self-paced) \u0111\u1EC3 nh\xE2n vi\xEAn t\u1EF1 \xF4n luy\u1EC7n k\u1EF9 n\u0103ng y\u1EBFu b\u1EA5t c\u1EE9 l\xFAc n\xE0o r\u1EA3nh gi\u1EEFa c\xE1c ca."
      ],
      challengeTitles: [
        "\u0110\xE0o t\u1EA1o t\u1ED1n k\xE9m ch\u1EADm",
        "Gi\u1EA3ng d\u1EA1y thi\u1EBFu chu\u1EA9n",
        "Kh\xF3 c\u1EADp nh\u1EADt nhanh",
        "Thi\u1EBFu th\u1EF1c h\xE0nh \u1EA3o",
        "Ch\u1EA5m thi th\u1EE7 c\xF4ng",
        "M\xF9 t\u1EF7 l\u1EC7 ti\u1EBFp thu",
        "Thi\u1EBFu h\u1ECDc ch\u1EE7 \u0111\u1ED9ng"
      ],
      conclusion: "C\u1EA7n x\xE2y d\u1EF1ng H\u1ECDc vi\u1EC7n s\u1ED1 CS Academy LMS \u1EE9ng d\u1EE5ng Micro-learning 5\u201310 ph\xFAt, m\xF4 ph\u1ECFng t\u01B0\u01A1ng t\xE1c th\u1EF1c t\u1EBF v\xE0 s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng 100% tr\u01B0\u1EDBc Go-live."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu s\u1ED1 h\xF3a & t\u1ED1c \u0111\u1ED9",
        items: [
          "S\u1ED1 h\xF3a 100% gi\xE1o tr\xECnh h\u1ED9i nh\u1EADp, s\u1EA3n ph\u1EA9m v\xE0 k\u1EF9 n\u0103ng m\u1EC1m th\xE0nh >85 module Micro-learning ng\u1EAFn g\u1ECDn 5\u201310 ph\xFAt.",
          "R\xFAt ng\u1EAFn th\u1EDDi gian Onboarding nh\xE2n s\u1EF1 m\u1EDBi t\u1EEB 28 ng\xE0y xu\u1ED1ng c\xF2n 9 ng\xE0y m\xE0 v\u1EABn n\xE2ng \u0111\u1ED9 v\u1EEFng nghi\u1EC7p v\u1EE5.",
          "\u0110\u1EA3m b\u1EA3o c\u1EADp nh\u1EADt ki\u1EBFn th\u1EE9c ch\xEDnh s\xE1ch m\u1EDBi t\u1EDBi 100% nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 v\xE0 BPO trong v\xF2ng 24 gi\u1EDD."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu ch\u1EA5t l\u01B0\u1EE3ng th\u1EF1c chi\u1EBFn",
        items: [
          "T\xEDch h\u1EE3p b\xE0i t\u1EADp m\xF4 ph\u1ECFng x\u1EED l\xFD cu\u1ED9c g\u1ECDi, chat v\xE0 thao t\xE1c m\xE0n h\xECnh CRM gi\u1EA3 l\u1EADp (Sandbox Simulation) tr\u01B0\u1EDBc khi g\u1EB7p kh\xE1ch th\u1EADt.",
          "\u0110\u1EA1t t\u1EF7 l\u1EC7 100% nh\xE2n s\u1EF1 v\u01B0\u1EE3t qua k\u1EF3 s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng v\xE0 nh\u1EADn ch\u1EE9ng ch\u1EC9 CS Academy m\u1EDBi \u0111\u01B0\u1EE3c m\u1EDF quy\u1EC1n ti\u1EBFp nh\u1EADn ca.",
          "Gi\u1EA3m 50% t\u1EF7 l\u1EC7 l\u1ED7i nghi\u1EC7p v\u1EE5 trong 30 ng\xE0y \u0111\u1EA7u l\xE0m vi\u1EC7c (Nesting) c\u1EE7a nh\xE2n s\u1EF1 m\u1EDBi."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu h\u1ECDc t\u1EADp su\u1ED1t \u0111\u1EDDi",
        items: [
          "Ph\xE2n t\xEDch d\u1EEF li\u1EC7u h\u1ECDc t\u1EADp (Learning Analytics) nh\u1EADn di\u1EC7n l\u1ED7 h\u1ED5ng ki\u1EBFn th\u1EE9c t\u1EEBng nh\xF3m \u0111\u1EC3 \u0111\u1EA9y b\xE0i \xF4n t\u1EADp t\u1EF1 \u0111\u1ED9ng.",
          "K\u1EBFt n\u1ED1i k\u1EBFt qu\u1EA3 h\u1ECDc t\u1EADp v\xE0 ch\u1EE9ng ch\u1EC9 n\xE2ng cao tr\xEAn CS Academy v\xE0o \u0111i\u1EC1u ki\u1EC7n x\xE9t th\u0103ng b\u1EADc ngh\u1EC1 nghi\u1EC7p.",
          "Ti\u1EBFt ki\u1EC7m t\u1ED1i thi\u1EC3u 60% chi ph\xED t\u1ED5 ch\u1EE9c \u0111\xE0o t\u1EA1o truy\u1EC1n th\u1ED1ng h\xE0ng n\u0103m."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Thi\u1EBFt k\u1EBF ki\u1EBFn tr\xFAc ch\u01B0\u01A1ng tr\xECnh CS Academy & b\u1EA3n \u0111\u1ED3 h\u1ECDc ph\u1EA7n",
        intro: "Ph\xE2n t\u1EA7ng to\xE0n b\u1ED9 tri th\u1EE9c CSKH th\xE0nh c\xE1c l\u1ED9 tr\xECnh h\u1ECDc t\u1EADp khoa h\u1ECDc theo t\u1EEBng vai tr\xF2 v\xE0 giai \u0111o\u1EA1n ph\xE1t tri\u1EC3n.",
        tasks: [
          "Ki\u1EC3m k\xEA to\xE0n b\u1ED9 khung ki\u1EBFn th\u1EE9c s\u1EA3n ph\u1EA9m, quy tr\xECnh SOP, c\xF4ng c\u1EE5 CRM v\xE0 k\u1EF9 n\u0103ng giao ti\u1EBFp c\u1EA7n thi\u1EBFt.",
          "C\u1EA5u tr\xFAc ch\u01B0\u01A1ng tr\xECnh th\xE0nh 4 h\u1ECDc vi\u1EC7n nh\xE1nh: H\u1ED9i nh\u1EADp (Onboarding), Nghi\u1EC7p v\u1EE5 Chuy\xEAn s\xE2u, K\u1EF9 n\u0103ng M\u1EC1m & C\u1EA3m x\xFAc, Qu\u1EA3n l\xFD K\u1EBF th\u1EEBa.",
          "Chia nh\u1ECF m\u1ED7i ch\u1EE7 \u0111\u1EC1 l\u1EDBn th\xE0nh c\xE1c b\xE0i h\u1ECDc Micro-learning d\xE0i 5\u201310 ph\xFAt xoay quanh duy nh\u1EA5t 1 m\u1EE5c ti\xEAu ghi nh\u1EDB.",
          "Thi\u1EBFt k\u1EBF l\u1ED9 tr\xECnh h\u1ECDc t\u1EADp b\u1EAFt bu\u1ED9c (Learning Path) ri\xEAng bi\u1EC7t cho nh\xF3m Hotline, Chat/Social, Back-office v\xE0 Team Leader.",
          "X\xE2y d\u1EF1ng quy chu\u1EA9n thi\u1EBFt k\u1EBF b\xE0i gi\u1EA3ng (Instructional Design Standard) b\u1EA3o \u0111\u1EA3m t\xEDnh sinh \u0111\u1ED9ng v\xE0 \u0111\u1ED3ng nh\u1EA5t."
        ],
        deliverable: "Khung Ch\u01B0\u01A1ng tr\xECnh CS Academy 4 c\u1EA5p \u0111\u1ED9 v\xE0 B\u1EA3n \u0111\u1ED3 85+ Module Micro-learning."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "S\u1EA3n xu\u1EA5t 85+ h\u1ECDc li\u1EC7u s\u1ED1 \u0111a ph\u01B0\u01A1ng ti\u1EC7n t\u01B0\u01A1ng t\xE1c",
        intro: "Chuy\u1EC3n h\xF3a t\xE0i li\u1EC7u kh\xF4 khan th\xE0nh video ng\u1EAFn, \u0111\u1ED3 h\u1ECDa chuy\u1EC3n \u0111\u1ED9ng v\xE0 b\xE0i gi\u1EA3ng t\u01B0\u01A1ng t\xE1c cu\u1ED1n h\xFAt.",
        tasks: [
          "S\u1EA3n xu\u1EA5t video h\u01B0\u1EDBng d\u1EABn ng\u1EAFn (Explainer Video), quay m\xE0n h\xECnh thao t\xE1c CRM th\u1EF1c t\u1EBF c\xF3 ch\xFA th\xEDch t\u1EEBng b\u01B0\u1EDBc.",
          "Thi\u1EBFt k\u1EBF c\xE1c th\u1EBB ghi nh\u1EDB nhanh (Flashcard), t\xECnh hu\u1ED1ng tr\u1EAFc nghi\u1EC7m nh\xE1nh (Branching Scenario) ngay gi\u1EEFa b\xE0i h\u1ECDc.",
          "Thu \xE2m th\u01B0 vi\u1EC7n cu\u1ED9c g\u1ECDi m\u1EABu chu\u1EA9n m\u1EF1c v\xE0 c\xE1c ca l\u1ED7i kinh \u0111i\u1EC3n c\xF3 ph\xE2n t\xEDch b\xECnh lu\u1EADn c\u1EE7a QA.",
          "\u0110\xF3ng g\xF3i h\u1ECDc li\u1EC7u theo chu\u1EA9n SCORM/xAPI t\u01B0\u01A1ng th\xEDch m\u01B0\u1EE3t m\xE0 tr\xEAn m\xE1y t\xEDnh l\u1EABn \u0111i\u1EC7n tho\u1EA1i.",
          "\xC1p d\u1EE5ng c\u01A1 ch\u1EBF ghi h\xECnh nhanh trong 2 gi\u1EDD \u0111\u1EC3 k\u1ECBp xu\u1EA5t b\u1EA3n c\xE1c b\xE0i h\u1ECDc c\u1EADp nh\u1EADt ch\xEDnh s\xE1ch kh\u1EA9n c\u1EA5p."
        ],
        deliverable: "Th\u01B0 vi\u1EC7n >85 Module Micro-learning chu\u1EA9n SCORM/xAPI gi\xE0u t\xEDnh t\u01B0\u01A1ng t\xE1c."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "X\xE2y d\u1EF1ng m\xF4i tr\u01B0\u1EDDng m\xF4 ph\u1ECFng th\u1EF1c h\xE0nh (Simulation Sandbox)",
        intro: 'T\u1EA1o kh\xF4ng gian "sai kh\xF4ng m\u1EA5t ti\u1EC1n" \u0111\u1EC3 nh\xE2n vi\xEAn r\xE8n ph\u1EA3n x\u1EA1 tr\u01B0\u1EDBc khi ti\u1EBFp x\xFAc kh\xE1ch h\xE0ng th\u1EADt.',
        tasks: [
          "Thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng CRM v\xE0 Softphone gi\u1EA3 l\u1EADp (Training Sandbox) m\xF4 ph\u1ECFng y h\u1EC7t giao di\u1EC7n l\xE0m vi\u1EC7c th\u1EADt.",
          "X\xE2y d\u1EF1ng 30 k\u1ECBch b\u1EA3n m\xF4 ph\u1ECFng cu\u1ED9c g\u1ECDi (Call Simulator) v\u1EDBi nhi\u1EC1u m\u1EE9c \u0111\u1ED9 c\u1EA3m x\xFAc kh\xE1ch h\xE0ng t\u1EEB vui v\u1EBB \u0111\u1EBFn b\u1EE9c x\xFAc.",
          "Thi\u1EBFt k\u1EBF b\xE0i t\u1EADp th\u1EF1c h\xE0nh ph\xE2n nh\xE1nh tr\u1EA3 l\u1EDDi Livechat t\xEDnh th\u1EDDi gian ph\u1EA3n h\u1ED3i th\u1EF1c t\u1EBF.",
          "T\xEDch h\u1EE3p t\xEDnh n\u0103ng t\u1EF1 ghi \xE2m ph\u1EA7n luy\u1EC7n n\xF3i c\u1EE7a h\u1ECDc vi\xEAn \u0111\u1EC3 gi\u1EA3ng vi\xEAn ho\u1EB7c AI ch\u1EA5m ph\xE1t \xE2m \u2013 ng\u1EEF \u0111i\u1EC7u.",
          "Thi\u1EBFt l\u1EADp b\xE0i t\u1EADp t\xECnh hu\u1ED1ng t\u1ED5ng h\u1EE3p cu\u1ED1i kh\xF3a k\u1EBFt h\u1EE3p v\u1EEBa tra c\u1EE9u Knowledge Base v\u1EEBa thao t\xE1c ticket."
        ],
        note: "M\u1ED7i h\u1ECDc vi\xEAn ph\u1EA3i ho\xE0n th\xE0nh t\u1ED1i thi\u1EC3u 15 ca m\xF4 ph\u1ECFng \u0111\u1EA1t \u0111i\u1EC3m \u2265 85% m\u1EDBi \u0111\u1EE7 \u0111i\u1EC1u ki\u1EC7n b\u01B0\u1EDBc v\xE0o b\xE0i thi t\u1ED1t nghi\u1EC7p.",
        deliverable: "H\u1EC7 th\u1ED1ng Simulation Sandbox v\xE0 B\u1ED9 30 k\u1ECBch b\u1EA3n th\u1EF1c h\xE0nh Call/Chat m\xF4 ph\u1ECFng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Tri\u1EC3n khai n\u1EC1n t\u1EA3ng LMS & h\u1EC7 th\u1ED1ng s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng",
        intro: "X\xE2y d\u1EF1ng c\u1ED5ng h\u1ECDc t\u1EADp tr\u1EF1c tuy\u1EBFn th\xF4ng minh theo d\xF5i ti\u1EBFn \u0111\u1ED9 t\u1EEBng c\xE1 nh\xE2n theo th\u1EDDi gian th\u1EF1c.",
        tasks: [
          "C\u1EA5u h\xECnh n\u1EC1n t\u1EA3ng Learning Management System (LMS) \u0111\u1ED3ng b\u1ED9 t\xE0i kho\u1EA3n SSO v\u1EDBi h\u1EC7 th\u1ED1ng nh\xE2n s\u1EF1 c\xF4ng ty.",
          "X\xE2y d\u1EF1ng ng\xE2n h\xE0ng h\u01A1n 1,000 c\xE2u h\u1ECFi tr\u1EAFc nghi\u1EC7m v\xE0 t\xECnh hu\u1ED1ng tr\u1ED9n \u0111\u1EC1 ng\u1EABu nhi\xEAn ch\u1ED1ng gian l\u1EADn.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF t\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m, ph\xE2n t\xEDch \u0111\xE1p \xE1n sai v\xE0 c\u1EA5p ch\u1EE9ng ch\u1EC9 \u0111i\u1EC7n t\u1EED ngay khi ho\xE0n th\xE0nh.",
          "T\xEDch h\u1EE3p y\u1EBFu t\u1ED1 Game h\xF3a (Gamification): t\xEDch \u0111i\u1EC3m XP, huy hi\u1EC7u ho\xE0n th\xE0nh kh\xF3a h\u1ECDc v\xE0 b\u1EA3ng x\u1EBFp h\u1EA1ng l\u1EDBp h\u1ECDc.",
          "K\u1EBFt n\u1ED1i API tr\u1EA1ng th\xE1i ho\xE0n th\xE0nh kh\xF3a c\u1EADp nh\u1EADt ki\u1EBFn th\u1EE9c v\u1EDBi quy\u1EC1n \u0111\u0103ng nh\u1EADp ca l\xE0m vi\u1EC7c h\xE0ng ng\xE0y."
        ],
        deliverable: "C\u1ED5ng CS Academy LMS tr\u1EF1c tuy\u1EBFn t\xEDch h\u1EE3p Ng\xE2n h\xE0ng 1,000+ c\xE2u h\u1ECFi & C\u1EA5p ch\u1EE9ng ch\u1EC9 t\u1EF1 \u0111\u1ED9ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "\xC1p d\u1EE5ng m\xF4 h\xECnh Blended Learning & t\u0103ng t\u1ED1c Onboarding 9 ng\xE0y",
        intro: "K\u1EBFt h\u1EE3p \u01B0u th\u1EBF t\u1EF1 h\u1ECDc linh ho\u1EA1t c\u1EE7a LMS v\u1EDBi k\xE8m c\u1EB7p th\u1EF1c chi\u1EBFn t\u1EA1i s\xE0n \u0111\u1EC3 t\u1ED1i \u01B0u th\u1EDDi gian h\u1ED9i nh\u1EADp.",
        tasks: [
          "Thi\u1EBFt k\u1EBF l\u1ECBch tr\xECnh Onboarding tinh g\u1ECDn 9 ng\xE0y: S\xE1ng t\u1EF1 h\u1ECDc Micro-learning tr\xEAn LMS \u2192 Chi\u1EC1u th\u1EF1c h\xE0nh Simulation & th\u1EA3o lu\u1EADn t\xECnh hu\u1ED1ng c\xF9ng Trainer.",
          'Chuy\u1EC3n giao vai tr\xF2 gi\u1EA3ng vi\xEAn t\u1EEB "\u0111\u1ECDc slide" sang "hu\u1EA5n luy\u1EC7n vi\xEAn" t\u1EADp trung gi\u1EA3i \u0111\xE1p \u0111i\u1EC3m kh\xF3 v\xE0 s\u1EEDa ng\u1EEF \u0111i\u1EC7u.',
          "B\u1ED1 tr\xED l\u1ED9 tr\xECnh 5 ng\xE0y Nesting c\xF3 Mentor k\xE8m 1-1 ngay khi h\u1ECDc vi\xEAn t\u1ED1t nghi\u1EC7p LMS b\u01B0\u1EDBc v\xE0o ca th\u1EADt.",
          "\xC1p d\u1EE5ng quy tr\xECnh \u0111\xE0o t\u1EA1o \u0111\u1ED3ng nh\u1EA5t cho c\u1EA3 l\u1EDBp h\u1ECDc n\u1ED9i b\u1ED9 v\xE0 c\xE1c \u0111\u1EE3t tuy\u1EC3n d\u1EE5ng t\u1EA1i \u0111\u1ED1i t\xE1c BPO.",
          "T\u1ED5 ch\u1EE9c thi s\xE1t h\u1EA1ch cu\u1ED1i kh\xF3a k\u1EBFt h\u1EE3p \u0111i\u1EC3m l\xFD thuy\u1EBFt LMS v\xE0 3 cu\u1ED9c g\u1ECDi/chat th\u1EF1c h\xE0nh th\u1EF1c t\u1EBF."
        ],
        deliverable: "M\xF4 h\xECnh Onboarding Blended 9 ng\xE0y chu\u1EA9n h\xF3a cho to\xE0n b\u1ED9 nh\xE2n s\u1EF1 m\u1EDBi v\xE0 BPO."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "\u0110\xE0o t\u1EA1o vi m\xF4 h\xE0ng tu\u1EA7n (Weekly Micro-Refresher) & kh\u1EAFc ph\u1EE5c l\u1ED7i QA",
        intro: "Bi\u1EBFn CS Academy th\xE0nh c\xF4ng c\u1EE5 b\u1EA3o tr\xEC ch\u1EA5t l\u01B0\u1EE3ng li\xEAn t\u1EE5c ch\u1EE9 kh\xF4ng ch\u1EC9 d\xF9ng m\u1ED9t l\u1EA7n khi m\u1EDBi v\xE0o.",
        tasks: [
          "T\u1EF1 \u0111\u1ED9ng ph\xE1t h\xE0nh c\xE1c b\xE0i ki\u1EC3m tra nhanh 3 ph\xFAt (Weekly Quiz) m\u1ED7i s\xE1ng th\u1EE9 Hai v\u1EC1 s\u1EA3n ph\u1EA9m v\xE0 ch\xEDnh s\xE1ch m\u1EDBi.",
          "T\xEDch h\u1EE3p d\u1EEF li\u1EC7u l\u1ED7i t\u1EEB b\u1ED9 ph\u1EADn QA: n\u1EBFu Agent m\u1EAFc l\u1ED7i \u1EDF nh\xF3m nghi\u1EC7p v\u1EE5 n\xE0o, h\u1EC7 th\u1ED1ng t\u1EF1 \u0111\u1ED9ng g\xE1n b\xE0i \xF4n t\u1EADp \u0111\xFAng chuy\xEAn \u0111\u1EC1 \u0111\xF3.",
          "T\u1ED5 ch\u1EE9c k\u1EF3 t\xE1i s\xE1t h\u1EA1ch ki\u1EBFn th\u1EE9c (Recertification) 6 th\xE1ng/l\u1EA7n cho 100% nh\xE2n s\u1EF1 v\u1EADn h\xE0nh.",
          "Cung c\u1EA5p c\xF4ng c\u1EE5 cho Team Leader theo d\xF5i ti\u1EBFn \u0111\u1ED9 ho\xE0n th\xE0nh kh\xF3a h\u1ECDc c\u1EE7a t\u1EEBng th\xE0nh vi\xEAn trong nh\xF3m.",
          "T\u1EA1o g\xF3c chia s\u1EBB k\u1EF9 n\u0103ng xu\u1EA5t s\u1EAFc t\u1EEB c\xE1c chuy\xEAn vi\xEAn k\u1EF3 c\u1EF1u tr\xEAn c\u1ED5ng Academy."
        ],
        deliverable: "C\u01A1 ch\u1EBF G\xE1n b\xE0i h\u1ECDc t\u1EF1 \u0111\u1ED9ng theo l\u1ED7i QA v\xE0 Ch\u01B0\u01A1ng tr\xECnh Recertification 6 th\xE1ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 \u0111\xE0o t\u1EA1o (Kirkpatrick) & t\u1ED1i \u01B0u n\u1ED9i dung",
        intro: "Li\xEAn k\u1EBFt tr\u1EF1c ti\u1EBFp s\u1ED1 li\u1EC7u h\u1ECDc t\u1EADp v\u1EDBi hi\u1EC7u su\u1EA5t l\xE0m vi\u1EC7c th\u1EF1c t\u1EBF tr\xEAn s\xE0n v\u1EADn h\xE0nh.",
        tasks: [
          "\u0110\xE1nh gi\xE1 ch\u1EA5t l\u01B0\u1EE3ng t\u1EEBng module theo 4 c\u1EA5p \u0111\u1ED9 Kirkpatrick: M\u1EE9c h\xE0i l\xF2ng h\u1ECDc vi\xEAn \u2013 \u0110i\u1EC3m thi \u2013 H\xE0nh vi \xE1p d\u1EE5ng th\u1EF1c t\u1EBF \u2013 T\xE1c \u0111\u1ED9ng KPI.",
          "Ph\xE2n t\xEDch c\xE2u h\u1ECFi ho\u1EB7c b\xE0i gi\u1EA3ng c\xF3 t\u1EF7 l\u1EC7 sai cao \u0111\u1EC3 bi\xEAn t\u1EADp l\u1EA1i n\u1ED9i dung d\u1EC5 hi\u1EC3u h\u01A1n.",
          "\u0110o t\u01B0\u01A1ng quan gi\u1EEFa \u0111i\u1EC3m s\u1ED1 t\u1ED1t nghi\u1EC7p CS Academy v\u1EDBi k\u1EBFt qu\u1EA3 CSAT v\xE0 AHT sau 30 ng\xE0y l\xEAn line.",
          "\u0110\u1ECBnh k\u1EF3 h\xE0ng qu\xFD lo\u1EA1i b\u1ECF ho\u1EB7c l\xE0m m\u1EDBi c\xE1c module l\u1ED7i th\u1EDDi theo v\xF2ng \u0111\u1EDDi s\u1EA3n ph\u1EA9m.",
          "B\xE1o c\xE1o ROI \u0111\xE0o t\u1EA1o ch\u1EE9ng minh chi ph\xED v\xE0 th\u1EDDi gian ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c g\u1EEDi Ban Gi\xE1m \u0111\u1ED1c."
        ],
        deliverable: "Dashboard Learning Analytics theo m\xF4 h\xECnh Kirkpatrick v\xE0 B\xE1o c\xE1o ROI CS Academy."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \xE1p d\u1EE5ng m\xF4 h\xECnh ADDIE k\u1EBFt h\u1EE3p t\u01B0 duy Micro-learning v\xE0 th\u1EF1c h\xE0nh m\xF4 ph\u1ECFng th\u1EF1c chi\u1EBFn nh\u1EB1m t\u1ED1i \u0111a h\xF3a t\u1ED1c \u0111\u1ED9 chuy\u1EC3n h\xF3a ki\u1EBFn th\u1EE9c th\xE0nh k\u1EF9 n\u0103ng.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Ph\xE2n t\xEDch L\u1ED7 h\u1ED5ng", desc: "R\xE0 so\xE1t gi\xE1o tr\xECnh c\u0169, x\xE1c \u0111\u1ECBnh 85+ ch\u1EE7 \u0111\u1EC1 tr\u1ECDng t\xE2m v\xE0 chu\u1EA9n \u0111\u1EA7u ra t\u1EEBng v\u1ECB tr\xED." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF H\u1ECDc li\u1EC7u S\u1ED1", desc: "Bi\xEAn so\u1EA1n k\u1ECBch b\u1EA3n Micro-learning 5\u201310 ph\xFAt, t\xECnh hu\u1ED1ng nh\xE1nh v\xE0 ng\xE2n h\xE0ng c\xE2u h\u1ECFi." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "X\xE2y LMS & Simulation", desc: "Tri\u1EC3n khai c\u1ED5ng LMS, t\xEDch h\u1EE3p Sandbox m\xF4 ph\u1ECFng Call/Chat v\xE0 ch\u1EA5m \u0111i\u1EC3m t\u1EF1 \u0111\u1ED9ng." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Pilot Onboarding 9 ng\xE0y", desc: "Th\u1EED nghi\u1EC7m kh\xF3a \u0111\xE0o t\u1EA1o tinh g\u1ECDn m\u1EDBi v\xE0 \u0111\u1ED1i chi\u1EBFu n\u0103ng l\u1EF1c v\u1EDBi kh\xF3a truy\u1EC1n th\u1ED1ng." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "V\u1EADn h\xE0nh & Li\xEAn k\u1EBFt QA", desc: "\xC1p d\u1EE5ng \u0111\u1EA1i tr\xE0 cho In-house/BPO v\xE0 t\u1EF1 \u0111\u1ED9ng \u0111\u1EA9y b\xE0i \xF4n t\u1EADp theo l\u1ED7i th\u1EF1c t\u1EBF." }
      ],
      outro: "M\u1ECDi b\xE0i h\u1ECDc tr\xEAn CS Academy \u0111\u1EC1u tu\xE2n th\u1EE7 nguy\xEAn t\u1EAFc 70-20-10: 10% l\xFD thuy\u1EBFt c\xF4 \u0111\u1ECDng \u2013 20% ph\u1EA3n h\u1ED3i k\xE8m c\u1EB7p \u2013 70% th\u1EF1c h\xE0nh m\xF4 ph\u1ECFng t\xECnh hu\u1ED1ng."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 c\u1EE7a H\u1ECDc vi\u1EC7n CS Academy \u0111\u01B0\u1EE3c ch\u1EE9ng minh qua th\u1EDDi gian h\u1ED9i nh\u1EADp, t\u1EF7 l\u1EC7 \u0111\u1EA1t chu\u1EA9n v\xE0 k\u1EBFt qu\u1EA3 th\u1EF1c t\u1EBF c\u1EE7a h\u1ECDc vi\xEAn sau t\u1ED1t nghi\u1EC7p.",
      table: [
        { category: "R\xFAt ng\u1EAFn Th\u1EDDi gian Onboarding", indicators: "T\u1EEB 28 ng\xE0y xu\u1ED1ng c\xF2n 9 ng\xE0y (nhanh g\u1EA5p 3 l\u1EA7n tr\u01B0\u1EDBc \u0111\xE2y)" },
        { category: "\u0110\u1ED9 ph\u1EE7 Ch\u1EE9ng ch\u1EC9 \u0110\u1EA7u ra", indicators: "100% nh\xE2n s\u1EF1 \u0111\u1EA1t ch\u1EE9ng ch\u1EC9 CS Academy tr\u01B0\u1EDBc khi ti\u1EBFp nh\u1EADn kh\xE1ch th\u1EADt" },
        { category: "Quy m\xF4 Th\u01B0 vi\u1EC7n H\u1ECDc li\u1EC7u", indicators: "> 85 module Micro-learning v\xE0 > 1,000 c\xE2u h\u1ECFi s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng" },
        { category: "T\u1EF7 l\u1EC7 C\u1EADp nh\u1EADt Ch\xEDnh s\xE1ch", indicators: "100% nh\xE2n s\u1EF1 ho\xE0n th\xE0nh b\xE0i h\u1ECDc ch\xEDnh s\xE1ch m\u1EDBi trong v\xF2ng 24 gi\u1EDD" },
        { category: "Gi\u1EA3m L\u1ED7i Nh\xE2n s\u1EF1 M\u1EDBi", indicators: "Gi\u1EA3m 50% l\u1ED7i nghi\u1EC7p v\u1EE5 trong 30 ng\xE0y \u0111\u1EA7u so v\u1EDBi \u0111\xE0o t\u1EA1o c\u0169" },
        { category: "Ti\u1EBFt ki\u1EC7m Chi ph\xED \u0110\xE0o t\u1EA1o", indicators: "Gi\u1EA3m > 60% chi ph\xED gi\u1EA3ng d\u1EA1y t\u1EADp trung v\xE0 v\u1EADn h\xE0nh l\u1EDBp h\u1ECDc" },
        { category: "M\u1EE9c \u0111\u1ED9 H\xE0i l\xF2ng H\u1ECDc vi\xEAn", indicators: "\u2265 94% h\u1ECDc vi\xEAn \u0111\xE1nh gi\xE1 cao t\xEDnh th\u1EF1c ti\u1EC5n c\u1EE7a b\xE0i m\xF4 ph\u1ECFng" }
      ],
      outro: "D\u1EEF li\u1EC7u h\u1ECDc t\u1EADp tr\xEAn LMS \u0111\u01B0\u1EE3c li\xEAn k\u1EBFt tr\u1EF1c ti\u1EBFp v\u1EDBi Dashboard hi\u1EC7u su\u1EA5t nh\xE2n vi\xEAn m\u1EDBi 30-60-90 ng\xE0y."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Gi\xE1m \u0111\u1ED1c H\u1ECDc vi\u1EC7n \u0110\xE0o t\u1EA1o CSKH ki\u1EBFn tr\xFAc v\xE0 v\u1EADn h\xE0nh to\xE0n b\u1ED9 h\u1ECDc vi\u1EC7n s\u1ED1, tr\xE1ch nhi\u1EC7m tr\u1ECDng t\xE2m bao g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc h\u1ECDc vi\u1EC7n", desc: "\u0110\u1ECBnh h\xECnh c\u1EA5u tr\xFAc ch\u01B0\u01A1ng tr\xECnh 4 c\u1EA5p \u0111\u1ED9 v\xE0 chu\u1EA9n h\xF3a quy tr\xECnh thi\u1EBFt k\u1EBF h\u1ECDc li\u1EC7u s\u1ED1." },
        { role: "\u0110\u1ED5i m\u1EDBi ph\u01B0\u01A1ng ph\xE1p", desc: "Chuy\u1EC3n \u0111\u1ED5i t\u1EEB gi\u1EA3ng l\xFD thuy\u1EBFt k\xE9o d\xE0i sang Micro-learning k\u1EBFt h\u1EE3p Simulation th\u1EF1c chi\u1EBFn." },
        { role: "X\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng", desc: "Ph\u1ED1i h\u1EE3p c\xF4ng ngh\u1EC7 tri\u1EC3n khai c\u1ED5ng LMS, Sandbox m\xF4 ph\u1ECFng v\xE0 c\u01A1 ch\u1EBF c\u1EA5p ch\u1EE9ng ch\u1EC9 t\u1EF1 \u0111\u1ED9ng." },
        { role: "Ki\u1EC3m so\xE1t chu\u1EA9n ra", desc: "Thi\u1EBFt l\u1EADp ng\u01B0\u1EE1ng s\xE1t h\u1EA1ch kh\u1EAFt khe b\u1EA3o \u0111\u1EA3m 100% nh\xE2n s\u1EF1 \u0111\u1EE7 n\u0103ng l\u1EF1c tr\u01B0\u1EDBc khi l\xEAn line." },
        { role: "K\u1EBFt n\u1ED1i QA \u2013 \u0110\xE0o t\u1EA1o", desc: "Thi\u1EBFt l\u1EADp v\xF2ng l\u1EB7p kh\xE9p k\xEDn \u0111\u01B0a l\u1ED7i th\u1EF1c t\u1EBF t\u1EEB QA th\xE0nh b\xE0i \xF4n t\u1EADp c\xE1 nh\xE2n h\xF3a tr\xEAn LMS." },
        { role: "Ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 Trainer", desc: "Hu\u1EA5n luy\u1EC7n gi\u1EA3ng vi\xEAn n\u1ED9i b\u1ED9 v\xE0 Trainer \u0111\u1ED1i t\xE1c BPO n\xE2ng t\u1EA7m th\xE0nh ng\u01B0\u1EDDi k\xE8m c\u1EB7p th\u1EF1c h\xE0nh." },
        { role: "Ch\u1EE9ng minh ROI", desc: "\u0110o l\u01B0\u1EDDng t\xE1c \u0111\u1ED9ng tr\u1EF1c ti\u1EBFp c\u1EE7a \u0111\xE0o t\u1EA1o t\u1EDBi ch\u1EC9 s\u1ED1 CSAT, FCR v\xE0 t\u1ED1c \u0111\u1ED9 b\u1EAFt nh\u1ECBp c\u1EE7a nh\xE2n s\u1EF1 m\u1EDBi." }
      ]
    },
    expectedOutcomes: {
      intro: "CS Academy LMS bi\u1EBFn \u0111\xE0o t\u1EA1o t\u1EEB \u0111i\u1EC3m ngh\u1EBDn t\u1ED1n k\xE9m th\xE0nh \u0111\xF2n b\u1EA9y t\u0103ng tr\u01B0\u1EDFng n\u0103ng l\u1EF1c th\u1EA7n t\u1ED1c cho to\xE0n kh\u1ED1i CSKH:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Nh\xE2n b\u1EA3n chu\u1EA9n m\u1EF1c \u0111\xE0o t\u1EA1o \u0111\u1ED3ng nh\u1EA5t tuy\u1EC7t \u0111\u1ED1i gi\u1EEFa nhi\u1EC1u chi nh\xE1nh v\xE0 nhi\u1EC1u \u0111\u1ED1i t\xE1c BPO." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "R\xFAt ng\u1EAFn Onboarding c\xF2n 9 ng\xE0y gi\xFAp k\u1ECBp th\u1EDDi b\u1ED5 sung l\u1EF1c l\u01B0\u1EE3ng cho c\xE1c m\xF9a cao \u0111i\u1EC3m kinh doanh." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "H\u1ECDc vi\xEAn t\u1EF1 tin th\u1EF1c h\xE0nh trong m\xF4i tr\u01B0\u1EDDng an to\xE0n tr\u01B0\u1EDBc khi g\u1EB7p kh\xE1ch th\u1EADt, ch\u1EE7 \u0111\u1ED9ng h\u1ECDc m\u1ECDi l\xFAc." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "Kho >85 module s\u1ED1 v\xE0 h\u1EC7 th\u1ED1ng s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng h\xF3a to\xE0n di\u1EC7n thay th\u1EBF qu\u1EA3n l\xFD \u0111\xE0o t\u1EA1o th\u1EE7 c\xF4ng." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: 'Kh\xF4ng ph\u1EA3i l\xE0m "chu\u1ED9t b\u1EA1ch" cho nh\xE2n vi\xEAn m\u1EDBi ch\u01B0a th\u1EA1o vi\u1EC7c; nh\u1EADn ph\u1EE5c v\u1EE5 chu\u1EA9n ngay l\u1EA7n \u0111\u1EA7u.' },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m >60% chi ph\xED \u0111\xE0o t\u1EA1o v\xE0 t\u1EA1o d\u1EF1ng t\xE0i s\u1EA3n tri th\u1EE9c s\u1ED1 tr\u01B0\u1EDDng t\u1ED3n cho t\u1ED5 ch\u1EE9c." }
      ],
      outro: "CS Academy \u0111\u01B0\u1EE3c nghi\u1EC7m thu v\u1EADn h\xE0nh th\u01B0\u1EDDng xuy\xEAn v\xE0 li\xEAn t\u1EE5c m\u1EDF r\u1ED9ng c\xE1c kh\xF3a k\u1EF9 n\u0103ng n\xE2ng cao theo chu k\u1EF3 h\xE0ng qu\xFD."
    },
    philosophy: {
      paragraphs: [
        "B\u1EA1n kh\xF4ng th\u1EC3 k\u1EF3 v\u1ECDng m\u1ED9t nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u x\u1EED l\xFD chuy\xEAn nghi\u1EC7p trong 3 ph\xFAt n\u1EBFu su\u1ED1t 4 tu\u1EA7n \u0111\xE0o t\u1EA1o b\u1EA1n ch\u1EC9 b\u1EAFt h\u1ECD ng\u1ED3i nghe \u0111\u1ECDc slide l\xFD thuy\u1EBFt m\u1ED9t chi\u1EC1u.",
        "\u0110\xE0o t\u1EA1o hi\u1EC7u qu\u1EA3 trong ng\xE0nh d\u1ECBch v\u1EE5 ph\u1EA3i gi\u1ED1ng nh\u01B0 hu\u1EA5n luy\u1EC7n phi c\xF4ng tr\xEAn bu\u1ED3ng l\xE1i gi\u1EA3 l\u1EADp: h\u1ECDc c\xF4 \u0111\u1ECDng theo t\u1EEBng m\xF4-\u0111un nh\u1ECF, th\u1EF1c h\xE0nh nhu\u1EA7n nhuy\u1EC5n c\xE1c t\xECnh hu\u1ED1ng kh\u1EA9n c\u1EA5p trong m\xF4i tr\u01B0\u1EDDng an to\xE0n v\xE0 ch\u1EC9 c\u1EA5t c\xE1nh khi \u0111\xE3 v\u01B0\u1EE3t qua s\xE1t h\u1EA1ch chu\u1EA9n.",
        "Khi tri th\u1EE9c \u0111\u01B0\u1EE3c s\u1ED1 h\xF3a th\xF4ng minh, m\u1ED7i nh\xE2n vi\xEAn \u0111\u1EC1u c\xF3 trong tay ng\u01B0\u1EDDi th\u1EA7y \u0111\u1ED3ng h\xE0nh 24/7 \u0111\u1EC3 t\u1EF1 tin tr\u01B0\u1EDFng th\xE0nh m\u1ED7i ng\xE0y."
      ],
      coreMessage: "\u0110\xE0o t\u1EA1o ch\u1EE7 \u0111\u1ED9ng, ki\u1EBFn th\u1EE9c v\u1EEFng v\xE0ng, t\u1EF1 tin ph\u1EE5c v\u1EE5."
    }
  },
  p5_2: {
    subtitleEn: "ASK Competency Framework & Dual Career Path Architecture",
    tagline: "Khung n\u0103ng l\u1EF1c ASK chu\u1EA9n h\xF3a \u2013 L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn k\xE9p \u2013 Gi\u1EEF ch\xE2n nh\xE2n t\xE0i \u2013 \u0110\xE0o t\u1EA1o l\xE3nh \u0111\u1EA1o k\u1EBF th\u1EEBa.",
    overview: [
      "X\xE2y d\u1EF1ng khung n\u0103ng l\u1EF1c ASK v\xE0 l\u1ED9 tr\xECnh ngh\u1EC1 nghi\u1EC7p l\xE0 d\u1EF1 \xE1n qu\u1EA3n tr\u1ECB con ng\u01B0\u1EDDi c\u1ED1t l\xF5i nh\u1EB1m gi\u1EA3i quy\u1EBFt b\xE0i to\xE1n t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c (Attrition) v\u1ED1n lu\xF4n cao trong ng\xE0nh d\u1ECBch v\u1EE5 kh\xE1ch h\xE0ng, b\u1EB1ng c\xE1ch ki\u1EBFn t\u1EA1o m\u1ED9t h\u1EC7 th\u1ED1ng \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c minh b\u1EA1ch theo 3 tr\u1EE5 c\u1ED9t Th\xE1i \u0111\u1ED9 (Attitude) \u2013 K\u1EF9 n\u0103ng (Skill) \u2013 Ki\u1EBFn th\u1EE9c (Knowledge) v\xE0 L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn k\xE9p (Dual Career Path).",
      "Thay v\xEC bu\u1ED9c m\u1ECDi nh\xE2n vi\xEAn gi\u1ECFi \u0111\u1EC1u ph\u1EA3i r\u1EBD sang l\xE0m qu\u1EA3n l\xFD \u0111\u1ED9i nh\xF3m m\u1EDBi \u0111\u01B0\u1EE3c t\u0103ng thu nh\u1EADp v\xE0 v\u1ECB th\u1EBF, d\u1EF1 \xE1n m\u1EDF ra hai c\xE1nh c\u1EEDa ph\xE1t tri\u1EC3n song h\xE0nh c\xF4ng b\u1EB1ng: Nh\xE1nh Qu\u1EA3n l\xFD V\u1EADn h\xE0nh (Team Lead \u2192 Manager) v\xE0 Nh\xE1nh Chuy\xEAn gia Nghi\u1EC7p v\u1EE5 (Senior Specialist \u2192 QA/Trainer/BA/CX Expert).",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Ph\xE1t tri\u1EC3n Nh\xE2n s\u1EF1 & V\u0103n h\xF3a CSKH, tr\u1ECDng t\xE2m l\xE0 m\xE3 h\xF3a ti\xEAu ch\xED l\xEAn b\u1EADc r\xF5 r\xE0ng tr\xEAn h\u1EC7 th\u1ED1ng HRM, v\u1EADn h\xE0nh ch\u01B0\u01A1ng tr\xECnh ph\xE1t hi\u1EC7n v\xE0 b\u1ED3i d\u01B0\u1EE1ng l\xE3nh \u0111\u1EA1o k\u1EBF th\u1EEBa (Succession Pipeline), gi\xFAp gi\u1EA3m t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c xu\u1ED1ng d\u01B0\u1EDBi 3% v\xE0 85% qu\u1EA3n l\xFD c\u1EA5p trung \u0111\u01B0\u1EE3c b\u1ED5 nhi\u1EC7m t\u1EEB ngu\u1ED3n n\u1ED9i b\u1ED9."
    ],
    context: {
      intro: "Khi nh\xE2n s\u1EF1 CSKH l\xE0m vi\u1EC7c t\u1EEB 6\u201312 th\xE1ng tr\u1EDF l\xEAn, \u0111\u1ED9ng l\u1EF1c g\u1EAFn b\xF3 th\u01B0\u1EDDng suy gi\u1EA3m nghi\xEAm tr\u1ECDng do 7 b\u1EA5t c\u1EADp v\u1EC1 ph\xE1t tri\u1EC3n ngh\u1EC1 nghi\u1EC7p:",
      challenges: [
        "Nh\xE2n vi\xEAn kh\xF4ng nh\xECn th\u1EA5y t\u01B0\u01A1ng lai ph\xE1t tri\u1EC3n sau 1 n\u0103m l\xE0m t\u1ED5ng \u0111\xE0i, d\u1EABn \u0111\u1EBFn t\xE2m l\xFD l\xE0m t\u1EA1m th\u1EDDi v\xE0 t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c cao.",
        "Ch\u1EC9 c\xF3 m\u1ED9t con \u0111\u01B0\u1EDDng l\xEAn l\xE0m Team Leader v\u1EDBi s\u1ED1 l\u01B0\u1EE3ng gh\u1EBF h\u1EA1n ch\u1EBF, khi\u1EBFn nh\u1EEFng chuy\xEAn vi\xEAn x\u1EED l\xFD nghi\u1EC7p v\u1EE5 c\u1EF1c gi\u1ECFi b\u1ECB k\u1EB9t b\u1EADc.",
        "Ti\xEAu ch\xED x\xE9t th\u0103ng ch\u1EE9c ho\u1EB7c t\u0103ng b\u1EADc l\u01B0\u01A1ng thi\u1EBFu r\xF5 r\xE0ng, \u0111\xF4i khi d\u1EF1a v\xE0o c\u1EA3m t\xEDnh ho\u1EB7c th\xE2m ni\xEAn thay v\xEC n\u0103ng l\u1EF1c th\u1EF1c t\u1EBF.",
        "Nhi\u1EC1u nh\xE2n vi\xEAn xu\u1EA5t s\u1EAFc \u0111\u01B0\u1EE3c c\u1EA5t nh\u1EAFc l\xEAn Team Lead nh\u01B0ng th\u1EA5t b\u1EA1i v\xEC thi\u1EBFu k\u1EF9 n\u0103ng qu\u1EA3n l\xFD, hu\u1EA5n luy\u1EC7n v\xE0 \u0111i\u1EC1u h\xE0nh ca.",
        "Nh\xE2n s\u1EF1 ch\u01B0a bi\u1EBFt m\xECnh \u0111ang thi\u1EBFu h\u1EE5t th\xE1i \u0111\u1ED9, k\u1EF9 n\u0103ng hay ki\u1EBFn th\u1EE9c n\xE0o c\u1EE5 th\u1EC3 \u0111\u1EC3 t\u1EF1 n\u1ED7 l\u1EF1c ho\xE0n thi\u1EC7n.",
        "Thi\u1EBFu \u0111\u1ED9i ng\u0169 k\u1EBF th\u1EEBa s\u1EB5n s\xE0ng n\xEAn m\u1ED7i khi c\xF3 qu\u1EA3n l\xFD ngh\u1EC9 vi\u1EC7c ho\u1EB7c m\u1EDF r\u1ED9ng quy m\xF4, ph\xF2ng ph\u1EA3i \u0111i tuy\u1EC3n ngo\xE0i m\u1EA5t th\u1EDDi gian th\xEDch nghi.",
        "\u0110\xE1nh gi\xE1 n\u0103ng l\u1EF1c \u0111\u1ECBnh k\u1EF3 mang t\xEDnh h\xECnh th\u1EE9c, kh\xF4ng g\u1EAFn k\u1EBFt v\u1EDBi k\u1EBF ho\u1EA1ch ph\xE1t tri\u1EC3n c\xE1 nh\xE2n (IDP) v\xE0 \u0111\xE3i ng\u1ED9."
      ],
      challengeTitles: [
        "M\u1EDD m\u1ECBt t\u01B0\u01A1ng lai",
        "Ngh\u1EBDn c\u1ED5 chai th\u0103ng ti\u1EBFn",
        "\u0110\xE1nh gi\xE1 c\u1EA3m t\xEDnh",
        "L\xE3nh \u0111\u1EA1o thi\u1EBFu b\xE0i b\u1EA3n",
        "Kh\xF4ng r\xF5 \u0111i\u1EC3m thi\u1EBFu",
        "H\u1EE5t ngu\u1ED3n k\u1EBF th\u1EEBa",
        "\u0110\xE1nh gi\xE1 h\xECnh th\u1EE9c"
      ],
      conclusion: "C\u1EA7n x\xE2y d\u1EF1ng Ma tr\u1EADn N\u0103ng l\u1EF1c ASK minh b\u1EA1ch cho t\u1EEBng c\u1EA5p b\u1EADc k\u1EBFt h\u1EE3p L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p v\xE0 H\u1ECDc vi\u1EC7n L\xE3nh \u0111\u1EA1o K\u1EBF th\u1EEBa b\xE0i b\u1EA3n."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu chu\u1EA9n h\xF3a n\u0103ng l\u1EF1c ASK",
        items: [
          "Thi\u1EBFt k\u1EBF ho\xE0n ch\u1EC9nh Khung n\u0103ng l\u1EF1c ASK (Th\xE1i \u0111\u1ED9 \u2013 K\u1EF9 n\u0103ng \u2013 Ki\u1EBFn th\u1EE9c) t\u1EEB c\u1EA5p T\u1EADp s\u1EF1 \u0111\u1EBFn Qu\u1EA3n l\xFD c\u1EA5p trung.",
          "\u0110\u1ECBnh l\u01B0\u1EE3ng r\xF5 t\u1EEBng m\u1EE9c \u0111\u1ED9 th\xE0nh th\u1EA1o (Level 1 \u0111\u1EBFn Level 5) k\xE8m h\xE0nh vi quan s\xE1t \u0111\u01B0\u1EE3c cho 100% v\u1ECB tr\xED.",
          "M\xE3 h\xF3a quy tr\xECnh \u0111\xE1nh gi\xE1 v\xE0 l\u01B0u h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c minh b\u1EA1ch tr\xEAn h\u1EC7 th\u1ED1ng HRM c\u1EE7a doanh nghi\u1EC7p."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu l\u1ED9 tr\xECnh k\xE9p & gi\u1EEF ch\xE2n",
        items: [
          "Tri\u1EC3n khai L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p (Management Track vs. Specialist Track) v\u1EDBi khung thu nh\u1EADp v\xE0 t\xF4n vinh t\u01B0\u01A1ng x\u1EE9ng.",
          "B\u1EA3o \u0111\u1EA3m 100% nh\xE2n vi\xEAn n\u1EAFm r\xF5 l\u1ED9 tr\xECnh ph\xE1t tri\u1EC3n c\xE1 nh\xE2n (IDP) ngay t\u1EEB th\xE1ng th\u1EE9 3 l\xE0m vi\u1EC7c.",
          "K\xE9o gi\u1EA3m t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c t\u1EF1 nguy\u1EC7n (Attrition Rate) xu\u1ED1ng d\u01B0\u1EDBi 3%/th\xE1ng, \u1ED5n \u0111\u1ECBnh \u0111\u1ED9i ng\u0169 n\xF2ng c\u1ED1t."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu \u0111\u1ED9i ng\u0169 k\u1EBF th\u1EEBa",
        items: [
          "V\u1EADn h\xE0nh ch\u01B0\u01A1ng tr\xECnh Qu\u1EA3n tr\u1ECB vi\xEAn T\u1EADp s\u1EF1 & L\xE3nh \u0111\u1EA1o K\u1EBF th\u1EEBa CSKH (Future Leaders Pipeline).",
          "\u0110\u1EA1t t\u1EF7 l\u1EC7 \u2265 85% v\u1ECB tr\xED Team Leader, QA, Trainer v\xE0 Supervisor \u0111\u01B0\u1EE3c b\u1ED5 nhi\u1EC7m t\u1EEB ngu\u1ED3n nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9.",
          "T\u1EA1o v\u0103n h\xF3a ph\xE1t tri\u1EC3n c\xF4ng b\u1EB1ng: th\u0103ng ti\u1EBFn b\u1EB1ng n\u0103ng l\u1EF1c th\u1EF1c ch\u1EE9ng v\xE0 gi\xE1 tr\u1ECB \u0111\xF3ng g\xF3p."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ph\xE2n t\xEDch c\xF4ng vi\u1EC7c & thi\u1EBFt k\u1EBF T\u1EEB \u0111i\u1EC3n N\u0103ng l\u1EF1c ASK",
        intro: "\u0110\u1ECBnh ngh\u0129a ch\xEDnh x\xE1c b\u1ED9 ph\u1EA9m ch\u1EA5t, k\u1EF9 n\u0103ng v\xE0 ki\u1EBFn th\u1EE9c t\u1EA1o n\xEAn m\u1ED9t nh\xE2n s\u1EF1 CSKH xu\u1EA5t s\u1EAFc \u1EDF t\u1EEBng c\u1EA5p \u0111\u1ED9.",
        tasks: [
          "T\u1ED5 ch\u1EE9c h\u1ED9i th\u1EA3o c\xF9ng Qu\u1EA3n l\xFD ca, Nh\xE2n s\u1EF1 v\xE0 c\xE1c Top Performer \u0111\u1EC3 gi\u1EA3i m\xE3 y\u1EBFu t\u1ED1 t\u1EA1o n\xEAn hi\u1EC7u su\u1EA5t v\u01B0\u1EE3t tr\u1ED9i.",
          "X\xE2y d\u1EF1ng T\u1EEB \u0111i\u1EC3n N\u0103ng l\u1EF1c ASK chia l\xE0m 3 tr\u1EE5 c\u1ED9t: Attitude (Th\u1EA5u c\u1EA3m, Ch\u1EE7 \u0111\u1ED9ng, K\u1EF7 lu\u1EADt, H\u1ECDc h\u1ECFi), Skill (Giao ti\u1EBFp, Gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1, \u0110a nhi\u1EC7m, Coaching), Knowledge (S\u1EA3n ph\u1EA9m, SOP, C\xF4ng c\u1EE5, Ph\xE2n t\xEDch d\u1EEF li\u1EC7u).",
          "Ph\xE2n c\u1EA5p thang \u0111o 5 b\u1EADc (C\u01A1 b\u1EA3n \u2192 Th\xE0nh th\u1EA1o \u2192 \u0110\u1ED9c l\u1EADp \u2192 Xu\u1EA5t s\u1EAFc \u2192 D\u1EABn d\u1EAFt/Chuy\xEAn gia) v\u1EDBi m\xF4 t\u1EA3 h\xE0nh vi c\u1EE5 th\u1EC3.",
          "Lo\u1EA1i b\u1ECF c\xE1c t\u1EEB ng\u1EEF \u0111\xE1nh gi\xE1 m\u01A1 h\u1ED3, b\u1EA3o \u0111\u1EA3m hai ng\u01B0\u1EDDi qu\u1EA3n l\xFD ch\u1EA5m c\xF9ng m\u1ED9t nh\xE2n s\u1EF1 c\xF3 k\u1EBFt qu\u1EA3 t\u01B0\u01A1ng \u0111\u1ED3ng.",
          "Th\u1EA9m \u0111\u1ECBnh t\xEDnh ph\xF9 h\u1EE3p c\u1EE7a khung ASK v\u1EDBi v\u0103n h\xF3a doanh nghi\u1EC7p v\xE0 chi\u1EBFn l\u01B0\u1EE3c nh\xE2n s\u1EF1 chung."
        ],
        deliverable: "B\u1ED9 T\u1EEB \u0111i\u1EC3n N\u0103ng l\u1EF1c ASK Ph\xF2ng CSKH 5 c\u1EA5p \u0111\u1ED9 chi ti\u1EBFt cho t\u1EEBng ch\u1EE9c danh."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Ki\u1EBFn tr\xFAc s\u01A1 \u0111\u1ED3 L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p (Dual Career Path)",
        intro: "M\u1EDF r\u1ED9ng c\u01A1 h\u1ED9i ph\xE1t tri\u1EC3n c\xF4ng b\u1EB1ng cho c\u1EA3 ng\u01B0\u1EDDi gi\u1ECFi d\u1EABn d\u1EAFt con ng\u01B0\u1EDDi l\u1EABn ng\u01B0\u1EDDi gi\u1ECFi chuy\xEAn m\xF4n s\xE2u.",
        tasks: [
          "Thi\u1EBFt k\u1EBF l\u1ED9 tr\xECnh 5\u20137 c\u1EA5p b\u1EADc t\u1EEB Agent T\u1EADp s\u1EF1 \u2192 Chuy\xEAn vi\xEAn \u2192 Chuy\xEAn vi\xEAn Cao c\u1EA5p tr\u01B0\u1EDBc khi ph\xE2n nh\xE1nh.",
          "X\xE2y d\u1EF1ng Nh\xE1nh Qu\u1EA3n l\xFD (Management Track): Ph\xF3 nh\xF3m/Buddy \u2192 Team Leader \u2192 Shift Supervisor \u2192 CS Operations Manager.",
          "X\xE2y d\u1EF1ng Nh\xE1nh Chuy\xEAn gia (Specialist Track): Senior Escalation Specialist \u2192 QA Analyst / Trainer / CS BA / Knowledge Lead \u2192 CX Specialist.",
          "Thi\u1EBFt k\u1EBF b\u1EA3ng quy \u0111\u1ED5i t\u01B0\u01A1ng \u0111\u01B0\u01A1ng v\u1EC1 c\u1EA5p b\u1EADc \u0111\xE3i ng\u1ED9, ph\u1EE5 c\u1EA5p chuy\xEAn m\xF4n v\xE0 quy\u1EC1n l\u1EE3i gi\u1EEFa hai nh\xE1nh.",
          "Cho ph\xE9p chuy\u1EC3n \u0111\u1ED5i linh ho\u1EA1t gi\u1EEFa hai nh\xE1nh khi nh\xE2n s\u1EF1 c\xF3 \u0111\u1EE7 t\xEDn ch\u1EC9 ASK b\u1ED5 sung."
        ],
        note: "M\u1ED7i b\u1EADc trong l\u1ED9 tr\xECnh \u0111\u1EC1u quy \u0111\u1ECBnh r\xF5 \u0111i\u1EC1u ki\u1EC7n t\u1ED1i thi\u1EC3u v\u1EC1 th\u1EDDi gian gi\u1EEF b\u1EADc, \u0111i\u1EC3m KPI/QA t\xEDch l\u0169y v\xE0 ch\u1EE9ng ch\u1EC9 ASK.",
        deliverable: "B\u1EA3n \u0111\u1ED3 L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p (Dual Career Path) v\xE0 Ch\xEDnh s\xE1ch \u0110\xE3i ng\u1ED9 theo c\u1EA5p b\u1EADc."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Chu\u1EA9n h\xF3a quy tr\xECnh \u0111\xE1nh gi\xE1 ASK 360\xB0 & t\xEDch h\u1EE3p HRM",
        intro: "Bi\u1EBFn vi\u1EC7c \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c th\xE0nh ho\u1EA1t \u0111\u1ED9ng minh b\u1EA1ch, kh\xE1ch quan v\xE0 s\u1ED1 h\xF3a ho\xE0n to\xE0n.",
        tasks: [
          "Thi\u1EBFt k\u1EBF quy tr\xECnh \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c \u0111\u1ECBnh k\u1EF3 6 th\xE1ng k\u1EBFt h\u1EE3p t\u1EF1 \u0111\xE1nh gi\xE1, \u0111\xE1nh gi\xE1 c\u1EE7a Team Lead, \u0111i\u1EC3m QA v\xE0 k\u1EBFt qu\u1EA3 KPI th\u1EF1c t\u1EBF.",
          "X\xE2y d\u1EF1ng b\xE0i \u0111\xE1nh gi\xE1 t\xECnh hu\u1ED1ng th\u1EF1c h\xE0nh ho\u1EB7c ph\u1ECFng v\u1EA5n h\u1ED9i \u0111\u1ED3ng (Assessment Center) cho c\xE1c m\u1ED1c n\xE2ng b\u1EADc quan tr\u1ECDng.",
          "M\xE3 h\xF3a b\u1ED9 ti\xEAu ch\xED ASK v\xE0 bi\u1EC3u m\u1EABu \u0111\xE1nh gi\xE1 tr\u1EF1c ti\u1EBFp l\xEAn h\u1EC7 th\u1ED1ng HRM c\u1EE7a c\xF4ng ty.",
          "T\u1EA1o bi\u1EC3u \u0111\u1ED3 m\u1EA1ng nh\u1EC7n (Radar Chart) hi\u1EC3n th\u1ECB r\xF5 \u0111i\u1EC3m m\u1EA1nh v\xE0 kho\u1EA3ng tr\u1ED1ng n\u0103ng l\u1EF1c c\u1EE7a t\u1EEBng c\xE1 nh\xE2n.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF ph\u1EA3n h\u1ED3i v\xE0 r\xE0 so\xE1t c\xF4ng b\u1EB1ng n\u1EBFu nh\xE2n vi\xEAn c\xF3 th\u1EAFc m\u1EAFc v\u1EC1 k\u1EBFt qu\u1EA3 ch\u1EA5m b\u1EADc."
        ],
        deliverable: "Quy tr\xECnh \u0110\xE1nh gi\xE1 ASK 360\xB0 t\xEDch h\u1EE3p HRM v\xE0 Bi\u1EC3u \u0111\u1ED3 N\u0103ng l\u1EF1c C\xE1 nh\xE2n."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Tri\u1EC3n khai K\u1EBF ho\u1EA1ch Ph\xE1t tri\u1EC3n C\xE1 nh\xE2n (IDP) & Coaching \u0111\u1ED3ng h\xE0nh",
        intro: "Gi\xFAp m\u1ED7i nh\xE2n vi\xEAn bi\u1EBFt ch\xEDnh x\xE1c l\u1ED9 tr\xECnh v\xE0 h\xE0nh \u0111\u1ED9ng c\u1EE5 th\u1EC3 \u0111\u1EC3 ch\u1EA1m t\u1EDBi b\u1EADc ngh\u1EC1 nghi\u1EC7p ti\u1EBFp theo.",
        tasks: [
          "H\u01B0\u1EDBng d\u1EABn 100% nh\xE2n s\u1EF1 l\u1EADp K\u1EBF ho\u1EA1ch Ph\xE1t tri\u1EC3n C\xE1 nh\xE2n (IDP) 6 th\xE1ng g\u1EAFn v\u1EDBi m\u1EE5c ti\xEAu n\xE2ng b\u1EADc mong mu\u1ED1n.",
          "\xC1p d\u1EE5ng m\xF4 h\xECnh 70-20-10 trong IDP: 70% giao vi\u1EC7c th\u1EED th\xE1ch t\u1EA1i ch\u1ED7 (l\xE0m Buddy k\xE8m ng\u01B0\u1EDDi m\u1EDBi, x\u1EED l\xFD ca VIP), 20% Coaching t\u1EEB qu\u1EA3n l\xFD, 10% kh\xF3a h\u1ECDc LMS.",
          "T\u1ED5 ch\u1EE9c bu\u1ED5i tr\xF2 chuy\u1EC7n \u0111\u1ECBnh h\u01B0\u1EDBng ngh\u1EC1 nghi\u1EC7p (Career Talk) 1-1 m\u1ED7i qu\xFD gi\u1EEFa Qu\u1EA3n l\xFD v\xE0 nh\xE2n vi\xEAn.",
          "G\u1EAFn c\xE1c module b\xE0i gi\u1EA3ng tr\xEAn CS Academy t\u01B0\u01A1ng \u1EE9ng v\u1EDBi t\u1EEBng l\u1ED7 h\u1ED5ng ASK \u0111\u1EC3 nh\xE2n vi\xEAn t\u1EF1 h\u1ECDc b\xF9 \u0111\u1EAFp.",
          "Theo d\xF5i ti\u1EBFn \u0111\u1ED9 ho\xE0n th\xE0nh m\u1EE5c ti\xEAu IDP ngay trong c\xE1c bu\u1ED5i review h\xE0ng th\xE1ng."
        ],
        deliverable: "M\u1EABu K\u1EBF ho\u1EA1ch Ph\xE1t tri\u1EC3n C\xE1 nh\xE2n (IDP) v\xE0 Quy tr\xECnh Career Talk 1-1 h\xE0ng qu\xFD."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "V\u1EADn h\xE0nh Ch\u01B0\u01A1ng tr\xECnh \u0110\xE0o t\u1EA1o L\xE3nh \u0111\u1EA1o K\u1EBF th\u1EEBa (Talent Pool)",
        intro: "Ch\u1EE7 \u0111\u1ED9ng chu\u1EA9n b\u1ECB s\u1EB5n l\u1EDBp Team Leader, QA v\xE0 Trainer t\xE0i n\u0103ng tr\u01B0\u1EDBc khi doanh nghi\u1EC7p c\u1EA7n b\u1ED5 nhi\u1EC7m.",
        tasks: [
          "T\u1ED5 ch\u1EE9c thi tuy\u1EC3n v\xE0 ch\u1ECDn l\u1ECDc top 10\u201315% nh\xE2n s\u1EF1 xu\u1EA5t s\u1EAFc nh\u1EA5t v\xE0o Nh\xF3m T\xE0i n\u0103ng K\u1EBF th\u1EEBa (CS Talent Pool) m\u1ED7i 6 th\xE1ng.",
          "Thi\u1EBFt k\u1EBF ch\u01B0\u01A1ng tr\xECnh hu\u1EA5n luy\u1EC7n chuy\xEAn s\xE2u 8 tu\u1EA7n v\u1EC1 qu\u1EA3n l\xFD ca, \u0111\u1ECDc b\xE1o c\xE1o, k\u1EF9 n\u0103ng Coaching, x\u1EED l\xFD xung \u0111\u1ED9t v\xE0 qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n.",
          "Ph\xE2n c\xF4ng m\u1ED7i h\u1ECDc vi\xEAn Talent Pool \u0111\u1EA3m nh\u1EADn vai tr\xF2 Ph\xF3 nh\xF3m t\u1EADp s\u1EF1 (Acting Lead) d\u01B0\u1EDBi s\u1EF1 k\xE8m c\u1EB7p c\u1EE7a Manager.",
          "Giao m\u1ED7i \u1EE9ng vi\xEAn ch\u1EE7 tr\xEC m\u1ED9t s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn v\u1EADn h\xE0nh nh\u1ECF \u0111\u1EC3 ki\u1EC3m ch\u1EE9ng n\u0103ng l\u1EF1c th\u1EF1c thi.",
          "T\u1ED5 ch\u1EE9c h\u1ED9i \u0111\u1ED3ng b\u1EA3o v\u1EC7 t\u1ED1t nghi\u1EC7p \u0111\u1EC3 c\u1EA5p ch\u1EE9ng nh\u1EADn S\u1EB5n s\xE0ng B\u1ED5 nhi\u1EC7m (Ready-now) khi c\xF3 v\u1ECB tr\xED tr\u1ED1ng."
        ],
        deliverable: "Ch\u01B0\u01A1ng tr\xECnh CS Future Leaders 8 tu\u1EA7n v\xE0 Danh s\xE1ch Nh\xE2n s\u1EF1 S\u1EB5n s\xE0ng K\u1EBF th\u1EEBa."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Truy\u1EC1n th\xF4ng v\u0103n h\xF3a ph\xE1t tri\u1EC3n & t\xF4n vinh chuy\u1EC3n b\u1EADc",
        intro: "Lan t\u1ECFa ni\u1EC1m tin v\u1EC1 c\u01A1 h\u1ED9i th\u0103ng ti\u1EBFn r\u1ED9ng m\u1EDF v\xE0 c\xF4ng b\u1EB1ng t\u1EDBi t\u1EEBng th\xE0nh vi\xEAn trong kh\u1ED1i.",
        tasks: [
          "T\u1ED5 ch\u1EE9c bu\u1ED5i ra m\u1EAFt c\xF4ng khai L\u1ED9 tr\xECnh Ngh\u1EC1 nghi\u1EC7p K\xE9p v\u1EDBi nh\u1EEFng c\xE2u chuy\u1EC7n ng\u01B0\u1EDDi th\u1EADt vi\u1EC7c th\u1EADt \u0111i l\xEAn t\u1EEB t\u1ED5ng \u0111\xE0i.",
          "Thi\u1EBFt k\u1EBF l\u1EC5 trao quy\u1EBFt \u0111\u1ECBnh n\xE2ng b\u1EADc, vinh danh tr\xEAn b\u1EA3n tin n\u1ED9i b\u1ED9 v\xE0 ghi nh\u1EADn c\xF4ng khai m\u1ED7i k\u1EF3 x\xE9t duy\u1EC7t.",
          "X\xE2y d\u1EF1ng c\u1ED5ng th\xF4ng tin n\u1ED9i b\u1ED9 hi\u1EC3n th\u1ECB r\xF5 c\xE1c v\u1ECB tr\xED \u0111ang m\u1EDF tuy\u1EC3n \u01B0u ti\xEAn n\u1ED9i b\u1ED9 (Internal Job Posting) tr\u01B0\u1EDBc khi tuy\u1EC3n ngo\xE0i.",
          "Kh\u1EA3o s\xE1t m\u1EE9c \u0111\u1ED9 h\xE0i l\xF2ng v\xE0 ni\u1EC1m tin v\xE0o c\u01A1 h\u1ED9i th\u0103ng ti\u1EBFn (Employee Engagement Survey) \u0111\u1ECBnh k\u1EF3 6 th\xE1ng.",
          "Khuy\u1EBFn kh\xEDch v\u0103n h\xF3a c\u1EDFi m\u1EDF \u0111\u1EC3 nh\xE2n s\u1EF1 m\u1EA1nh d\u1EA1n \u0111\u0103ng k\xFD th\u1EED s\u1EE9c \u1EDF c\xE1c nh\xE1nh chuy\xEAn m\xF4n m\u1EDBi."
        ],
        deliverable: "Ch\u01B0\u01A1ng tr\xECnh Truy\u1EC1n th\xF4ng Ngh\u1EC1 nghi\u1EC7p CSKH v\xE0 Quy ch\u1EBF \u01AFu ti\xEAn Tuy\u1EC3n d\u1EE5ng N\u1ED9i b\u1ED9."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "Theo d\xF5i t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n & hi\u1EC7u chu\u1EA9n khung n\u0103ng l\u1EF1c h\xE0ng n\u0103m",
        intro: "B\u1EA3o \u0111\u1EA3m h\u1EC7 th\u1ED1ng ASK v\xE0 l\u1ED9 tr\xECnh ngh\u1EC1 nghi\u1EC7p lu\xF4n theo k\u1ECBp s\u1EF1 ti\u1EBFn h\xF3a c\u1EE7a ng\xE0nh CSKH s\u1ED1.",
        tasks: [
          'Ph\xE2n t\xEDch d\u1EEF li\u1EC7u ph\u1ECFng v\u1EA5n ngh\u1EC9 vi\u1EC7c (Exit Interview) \u0111\u1EC3 \u0111o m\u1EE9c \u0111\u1ED9 c\u1EA3i thi\u1EC7n v\u1EC1 l\xFD do "thi\u1EBFu c\u01A1 h\u1ED9i ph\xE1t tri\u1EC3n".',
          "\u0110o t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n nh\xF3m nh\xE2n s\u1EF1 gi\u1ECFi (Top Talent Retention) v\xE0 t\u1EF7 l\u1EC7 th\xE0nh c\xF4ng sau 6 th\xE1ng c\u1EE7a c\xE1c qu\u1EA3n l\xFD b\u1ED5 nhi\u1EC7m n\u1ED9i b\u1ED9.",
          "\u0110\u1ECBnh k\u1EF3 h\xE0ng n\u0103m c\u1EADp nh\u1EADt c\xE1c n\u0103ng l\u1EF1c m\u1EDBi v\xE0o khung ASK (nh\u01B0 n\u0103ng l\u1EF1c l\xE0m vi\u1EC7c c\xF9ng AI Copilot, ph\xE2n t\xEDch d\u1EEF li\u1EC7u VoC).",
          "\u0110i\u1EC1u ch\u1EC9nh ng\xE2n s\xE1ch qu\u1EF9 l\u01B0\u01A1ng n\xE2ng b\u1EADc \u0111\u1EC3 b\u1EA3o \u0111\u1EA3m t\xEDnh c\u1EA1nh tranh v\u1EDBi th\u1ECB tr\u01B0\u1EDDng lao \u0111\u1ED9ng.",
          "B\xE1o c\xE1o s\u1EE9c kh\u1ECFe ngu\u1ED3n nh\xE2n l\u1EF1c k\u1EBF th\u1EEBa h\xE0ng qu\xFD l\xEAn Ban Gi\xE1m \u0111\u1ED1c v\xE0 Gi\xE1m \u0111\u1ED1c Nh\xE2n s\u1EF1."
        ],
        deliverable: "B\xE1o c\xE1o \u0110o l\u01B0\u1EDDng Gi\u1EEF ch\xE2n & K\u1EBF th\u1EEBa H\xE0ng n\u0103m v\xE0 Phi\xEAn b\u1EA3n ASK c\u1EADp nh\u1EADt."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n k\u1EBFt h\u1EE3p ph\u01B0\u01A1ng ph\xE1p lu\u1EADn x\xE2y d\u1EF1ng T\u1EEB \u0111i\u1EC3n N\u0103ng l\u1EF1c ASK chu\u1EA9n nh\xE2n s\u1EF1 qu\u1ED1c t\u1EBF v\u1EDBi m\xF4 h\xECnh ph\xE1t tri\u1EC3n nh\xE2n t\xE0i 70-20-10 th\u1EF1c ti\u1EC5n.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Gi\u1EA3i m\xE3 N\u0103ng l\u1EF1c", desc: "Ph\u1ECFng v\u1EA5n Top Performer v\xE0 x\xE2y d\u1EF1ng T\u1EEB \u0111i\u1EC3n ASK 5 c\u1EA5p \u0111\u1ED9 chi ti\u1EBFt." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Thi\u1EBFt k\u1EBF L\u1ED9 tr\xECnh K\xE9p", desc: "X\xE2y nh\xE1nh Qu\u1EA3n l\xFD v\xE0 Chuy\xEAn gia k\xE8m b\u1EA3ng \u0111\xE3i ng\u1ED9 c\xF4ng b\u1EB1ng." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "S\u1ED1 h\xF3a \u0110\xE1nh gi\xE1 HRM", desc: "M\xE3 h\xF3a ti\xEAu ch\xED \u0111\xE1nh gi\xE1 360\xB0, bi\u1EC3u \u0111\u1ED3 Radar v\xE0 quy tr\xECnh l\u1EADp IDP." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "\u0110\xE0o t\u1EA1o K\u1EBF th\u1EEBa", desc: "V\u1EADn h\xE0nh CS Talent Pool 8 tu\u1EA7n v\xE0 th\u1EF1c t\u1EADp vai tr\xF2 Acting Lead." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "B\u1ED5 nhi\u1EC7m & Duy tr\xEC", desc: "\u01AFu ti\xEAn c\u1EA5t nh\u1EAFc n\u1ED9i b\u1ED9, \u0111o t\u1EF7 l\u1EC7 gi\u1EEF ch\xE2n v\xE0 n\xE2ng c\u1EA5p ASK h\xE0ng n\u0103m." }
      ],
      outro: "M\u1ECDi k\u1EF3 x\xE9t n\xE2ng b\u1EADc v\xE0 tuy\u1EC3n ch\u1ECDn Talent Pool \u0111\u1EC1u c\xF3 h\u1ED9i \u0111\u1ED3ng ch\u1EA5m \u0111\u1ED9c l\u1EADp g\u1ED3m Qu\u1EA3n l\xFD tr\u1EF1c ti\u1EBFp, QA/\u0110\xE0o t\u1EA1o v\xE0 Nh\xE2n s\u1EF1."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 \u0111\u1EA7u t\u01B0 v\xE0o h\u1EC7 th\u1ED1ng ph\xE1t tri\u1EC3n con ng\u01B0\u1EDDi \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng r\xF5 r\xE0ng qua \u0111\u1ED9 \u1ED5n \u0111\u1ECBnh nh\xE2n s\u1EF1 v\xE0 t\u1EF7 l\u1EC7 t\u1EF1 cung c\u1EA5p l\xE3nh \u0111\u1EA1o.",
      table: [
        { category: "\u0110\u1ED9 r\xF5 L\u1ED9 tr\xECnh Ngh\u1EC1 nghi\u1EC7p", indicators: "100% nh\xE2n vi\xEAn c\xF3 l\u1ED9 tr\xECnh ph\xE1t tri\u1EC3n v\xE0 IDP r\xF5 r\xE0ng t\u1EEB th\xE1ng th\u1EE9 3" },
        { category: "Gi\u1EA3m T\u1EF7 l\u1EC7 Ngh\u1EC9 vi\u1EC7c", indicators: "Gi\u1EA3m t\u1EF7 l\u1EC7 Attrition Rate xu\u1ED1ng < 3%/th\xE1ng (v\u01B0\u1EE3t chu\u1EA9n ng\xE0nh)" },
        { category: "T\u1EF7 l\u1EC7 B\u1ED5 nhi\u1EC7m N\u1ED9i b\u1ED9", indicators: "85% v\u1ECB tr\xED qu\u1EA3n l\xFD c\u1EA5p trung v\xE0 chuy\xEAn gia \u0111\u01B0\u1EE3c c\u1EA5t nh\u1EAFc t\u1EEB n\u1ED9i b\u1ED9" },
        { category: "T\u1EF7 l\u1EC7 Gi\u1EEF ch\xE2n Nh\xE2n t\xE0i", indicators: "\u2265 92% nh\xF3m Top Performer g\u1EAFn b\xF3 tr\xEAn 18\u201324 th\xE1ng" },
        { category: "Hi\u1EC7u qu\u1EA3 Qu\u1EA3n l\xFD K\u1EBF th\u1EEBa", indicators: "\u2265 90% Team Leader m\u1EDBi b\u1ED5 nhi\u1EC7m \u0111\u1EA1t chu\u1EA9n KPI trong 2 qu\xFD \u0111\u1EA7u" },
        { category: "Ch\u1EC9 s\u1ED1 G\u1EAFn k\u1EBFt Nh\xE2n vi\xEAn", indicators: "\u0110i\u1EC3m eNPS & Engagement m\u1EE5c ti\xEAu ph\xE1t tri\u1EC3n t\u0103ng +30 \u0111i\u1EC3m" },
        { category: "S\u1ED1 h\xF3a H\u1ED3 s\u01A1 N\u0103ng l\u1EF1c", indicators: "100% k\u1EF3 \u0111\xE1nh gi\xE1 ASK th\u1EF1c hi\u1EC7n minh b\u1EA1ch tr\xEAn h\u1EC7 th\u1ED1ng HRM" }
      ],
      outro: "S\u1ED1 li\u1EC7u bi\u1EBFn \u0111\u1ED9ng nh\xE2n s\u1EF1 v\xE0 k\u1EBFt qu\u1EA3 k\u1EBF th\u1EEBa \u0111\u01B0\u1EE3c \u0111\u1ED1i so\xE1t h\xE0ng th\xE1ng c\xF9ng ph\xF2ng Nh\xE2n s\u1EF1 (HRBP)."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng nh\xF3m Ph\xE1t tri\u1EC3n Nh\xE2n s\u1EF1 & V\u0103n h\xF3a CSKH ki\u1EBFn t\u1EA1o h\u1EC7 sinh th\xE1i ph\xE1t tri\u1EC3n ngh\u1EC1 nghi\u1EC7p cho \u0111\u1ED9i ng\u0169, tr\u1ECDng tr\xE1ch g\u1ED3m:",
      items: [
        { role: "\u0110\u1ECBnh chu\u1EA9n n\u0103ng l\u1EF1c", desc: "Thi\u1EBFt k\u1EBF T\u1EEB \u0111i\u1EC3n ASK 5 c\u1EA5p \u0111\u1ED9 b\u1EA3o \u0111\u1EA3m ph\u1EA3n \xE1nh \u0111\xFAng y\xEAu c\u1EA7u th\u1EF1c chi\u1EBFn c\u1EE7a ngh\u1EC1 CSKH." },
        { role: "Ki\u1EBFn t\u1EA1o c\u01A1 h\u1ED9i", desc: "Ph\xE1 v\u1EE1 th\u1EBF \u0111\u1ED9c \u0111\u1EA1o b\u1EB1ng L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p t\xF4n vinh c\u1EA3 qu\u1EA3n l\xFD l\u1EABn chuy\xEAn gia s\xE2u." },
        { role: "\u0110\u1EA3m b\u1EA3o c\xF4ng b\u1EB1ng", desc: "S\u1ED1 h\xF3a ti\xEAu ch\xED \u0111\xE1nh gi\xE1 v\xE0 ch\u1EE7 tr\xEC h\u1ED9i \u0111\u1ED3ng th\u1EA9m \u0111\u1ECBnh th\u0103ng b\u1EADc kh\xE1ch quan." },
        { role: "\u01AF\u01A1m m\u1EA7m l\xE3nh \u0111\u1EA1o", desc: "Tr\u1EF1c ti\u1EBFp gi\u1EA3ng d\u1EA1y, k\xE8m c\u1EB7p v\xE0 giao \u0111\u1EC1 b\xE0i th\u1EF1c t\u1EBF cho th\u1EBF h\u1EC7 CS Talent Pool." },
        { role: "Ph\u1ED1i h\u1EE3p nh\xE2n s\u1EF1", desc: "L\xE0m vi\u1EC7c v\u1EDBi Ban Gi\xE1m \u0111\u1ED1c & HR \u0111\u1EC3 g\u1EAFn li\u1EC1n b\u1EADc n\u0103ng l\u1EF1c ASK v\u1EDBi ch\xEDnh s\xE1ch l\u01B0\u01A1ng th\u01B0\u1EDFng." },
        { role: "L\u1EAFng nghe \u0111\u1ED9i ng\u0169", desc: "Duy tr\xEC \u0111\u1ED1i tho\u1EA1i ngh\u1EC1 nghi\u1EC7p (Career Talk) \u0111\u1EC3 k\u1ECBp th\u1EDDi gi\u1EEF ch\xE2n nh\xE2n s\u1EF1 t\xE2m huy\u1EBFt." },
        { role: "X\xE2y v\u0103n h\xF3a h\u1ECDc t\u1EADp", desc: "Bi\u1EBFn m\u1ED7i k\u1EF3 \u0111\xE1nh gi\xE1 th\xE0nh b\u01B0\u1EDBc \u0111\u1EC7m ph\xE1t tri\u1EC3n b\u1EA3n th\xE2n thay v\xEC th\u1EE7 t\u1EE5c h\xE0nh ch\xEDnh." }
      ]
    },
    expectedOutcomes: {
      intro: "Khung n\u0103ng l\u1EF1c ASK v\xE0 L\u1ED9 tr\xECnh K\xE9p t\u1EA1o n\xEAn \u0111\u1ED9i ng\u0169 nh\xE2n s\u1EF1 g\u1EAFn b\xF3 s\xE2u s\u1EAFc, tr\u01B0\u1EDFng th\xE0nh t\u1EEB n\u1ED9i l\u1EF1c:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "X\xE2y d\u1EF1ng b\u1ED9 m\xE1y t\u1EF1 s\u1EA3n sinh l\xE3nh \u0111\u1EA1o v\u1EDBi 85% qu\u1EA3n l\xFD c\u1EA5p trung tr\u01B0\u1EDFng th\xE0nh t\u1EEB n\u1ED9i b\u1ED9." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Gi\u1EA3m t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c xu\u1ED1ng <3% gi\xFAp \u1ED5n \u0111\u1ECBnh ch\u1EA5t l\u01B0\u1EE3ng s\xE0n v\u1EADn h\xE0nh, gi\u1EA3m \xE1p l\u1EF1c tuy\u1EC3n d\u1EE5ng." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "M\u1ED7i c\xE1 nh\xE2n nh\xECn th\u1EA5y r\xF5 t\u01B0\u01A1ng lai ngh\u1EC1 nghi\u1EC7p, bi\u1EBFt ch\xEDnh x\xE1c m\xECnh c\u1EA7n r\xE8n k\u1EF9 n\u0103ng g\xEC \u0111\u1EC3 ti\u1EBFn l\xEAn." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "H\u1EC7 th\u1ED1ng HRM l\u01B0u tr\u1EEF tr\u1ECDn v\u1EB9n h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c ASK, bi\u1EC3u \u0111\u1ED3 ti\u1EBFn b\u1ED9 v\xE0 ch\u1EE9ng ch\u1EC9 c\u1EE7a t\u1EEBng ng\u01B0\u1EDDi." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "\u0110\u01B0\u1EE3c ph\u1EE5c v\u1EE5 b\u1EDFi \u0111\u1ED9i ng\u0169 chuy\xEAn vi\xEAn g\u1EAFn b\xF3 l\xE2u n\u0103m, am hi\u1EC3u s\xE2u s\u1EAFc v\xE0 t\u1EADn t\xE2m v\u1EDBi ngh\u1EC1." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Ti\u1EBFt ki\u1EC7m h\xE0ng t\u1EF7 \u0111\u1ED3ng chi ph\xED tuy\u1EC3n m\u1EDBi \u2013 \u0111\xE0o t\u1EA1o l\u1EA1i v\xE0 gi\u1EEF v\u1EEFng b\u1EA3n s\u1EAFc v\u0103n h\xF3a d\u1ECBch v\u1EE5." }
      ],
      outro: "H\u1EC7 th\u1ED1ng ASK v\xE0 L\u1ED9 tr\xECnh K\xE9p tr\u1EDF th\xE0nh l\u1EE3i th\u1EBF c\u1EA1nh tranh thu h\xFAt v\xE0 gi\u1EEF ch\xE2n nh\xE2n t\xE0i CSKH h\xE0ng \u0111\u1EA7u."
    },
    philosophy: {
      paragraphs: [
        'Ngh\u1EC1 ch\u0103m s\xF3c kh\xE1ch h\xE0ng kh\xF4ng ph\u1EA3i l\xE0 "tr\u1EA1m d\u1EEBng ch\xE2n t\u1EA1m b\u1EE3", m\xE0 l\xE0 n\u01A1i r\xE8n luy\u1EC7n to\xE0n di\u1EC7n nh\u1EA5t v\u1EC1 th\u1EA5u c\u1EA3m, t\u01B0 duy h\u1EC7 th\u1ED1ng v\xE0 b\u1EA3n l\u0129nh gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1. Nh\u01B0ng \u0111\u1ED9i ng\u0169 ch\u1EC9 coi \u0111\xE2y l\xE0 s\u1EF1 nghi\u1EC7p n\u1EBFu doanh nghi\u1EC7p v\u1EBD cho h\u1ECD th\u1EA5y m\u1ED9t con \u0111\u01B0\u1EDDng \u0111i xa r\xF5 r\xE0ng.',
        "Sai l\u1EA7m ph\u1ED5 bi\u1EBFn nh\u1EA5t c\u1EE7a qu\u1EA3n tr\u1ECB nh\xE2n s\u1EF1 l\xE0 \u0111\u1EA9y m\u1ED9t chuy\xEAn vi\xEAn t\u01B0 v\u1EA5n c\u1EF1c gi\u1ECFi l\xEAn l\xE0m qu\u1EA3n l\xFD d\xF9 h\u1ECD kh\xF4ng ph\xF9 h\u1EE3p d\u1EABn d\u1EAFt ng\u01B0\u1EDDi kh\xE1c \u2014 k\u1EBFt qu\u1EA3 l\xE0 m\u1EA5t m\u1ED9t chuy\xEAn gia gi\u1ECFi v\xE0 c\xF3 th\xEAm m\u1ED9t qu\u1EA3n l\xFD k\xE9m. L\u1ED9 tr\xECnh Th\u0103ng ti\u1EBFn K\xE9p gi\u1EA3i ph\xF3ng con ng\u01B0\u1EDDi \u0111\u1EC3 h\u1ECD t\u1ECFa s\xE1ng \u0111\xFAng v\u1EDBi thi\xEAn h\u01B0\u1EDBng c\u1EE7a m\xECnh.",
        "Khi ng\u01B0\u1EDDi \u0111\u1EE9ng \u0111\u1EA7u \u0111\u1EB7t t\xE2m huy\u1EBFt b\u1ED3i d\u01B0\u1EE1ng th\u1EBF h\u1EC7 k\u1EBF c\u1EADn \u0111i xa h\u01A1n c\u1EA3 ch\xEDnh m\xECnh, t\u1ED5 ch\u1EE9c s\u1EBD s\u1EDF h\u1EEFu m\u1ED9t s\u1EE9c s\u1ED1ng b\u1EC1n v\u1EEFng kh\xF4ng g\xEC thay th\u1EBF \u0111\u01B0\u1EE3c."
      ],
      coreMessage: "L\u1ED9 tr\xECnh r\xF5 r\xE0ng, ph\xE1t tri\u1EC3n b\u1EA3n th\xE2n, g\u1EAFn k\u1EBFt b\u1EC1n v\u1EEFng."
    }
  },
  p5_3: {
    subtitleEn: "AI-Powered Self-Service Help Center & 24/7 Automated Ticket Portal",
    tagline: "650+ b\xE0i vi\u1EBFt chu\u1EA9n SEO \u2013 T\xECm ki\u1EBFm AI th\xF4ng minh \u2013 Tra c\u1EE9u ticket 24/7 \u2013 Gi\u1EA3m 45% t\u1EA3i y\xEAu c\u1EA7u l\u1EB7p.",
    overview: [
      "X\xE2y d\u1EF1ng trung t\xE2m h\u1ED7 tr\u1EE3 kh\xE1ch h\xE0ng t\u1EF1 ph\u1EE5c v\u1EE5 l\xE0 d\u1EF1 \xE1n thi\u1EBFt l\u1EADp c\u1ED5ng th\xF4ng tin Self-Service Help Center t\u1EADp trung tr\xEAn c\u1EA3 Web v\xE0 Mobile App, bi\xEAn so\u1EA1n h\u1EC7 th\u1ED1ng >650 b\xE0i vi\u1EBFt h\u01B0\u1EDBng d\u1EABn chu\u1EA9n SEO k\u1EBFt h\u1EE3p c\xF4ng c\u1EE5 t\xECm ki\u1EBFm ng\u1EEF ngh\u0129a AI Search v\xE0 c\u1ED5ng tra c\u1EE9u ti\u1EBFn \u0111\u1ED9 ticket t\u1EF1 \u0111\u1ED9ng 24/7.",
      "Thay v\xEC \u0111\u1EC3 kh\xE1ch h\xE0ng ph\u1EA3i g\u1ECDi t\u1ED5ng \u0111\xE0i hay ch\u1EDD nh\xE2n vi\xEAn chat ch\u1EC9 \u0111\u1EC3 h\u1ECFi nh\u1EEFng c\xE2u ph\u1ED5 th\xF4ng nh\u01B0 c\xE1ch \u0111\u1ED5i m\u1EADt kh\u1EA9u, tra l\u1ECBch s\u1EED \u0111\u1ED1i so\xE1t ho\u1EB7c \u0111i\u1EC1u ki\u1EC7n ho\xE0n ti\u1EC1n, d\u1EF1 \xE1n trao cho ng\u01B0\u1EDDi d\xF9ng quy\u1EC1n ch\u1EE7 \u0111\u1ED9ng gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1 ngay t\u1EE9c th\xEC ch\u1EC9 trong 30 gi\xE2y b\u1EA5t k\u1EC3 ng\xE0y \u0111\xEAm.",
      "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Trung t\xE2m H\u1ED7 tr\u1EE3 & Tri th\u1EE9c, tr\u1ECDng t\xE2m l\xE0 t\u1ED1i \u01B0u ki\u1EBFn tr\xFAc th\xF4ng tin theo g\xF3c nh\xECn ng\u01B0\u1EDDi d\xF9ng cu\u1ED1i, k\u1EBFt n\u1ED1i lu\u1ED3ng \u0111\u1EA9y b\xE0i vi\u1EBFt th\xF4ng minh ngay tr\u01B0\u1EDBc n\xFAt g\u1ECDi t\u1ED5ng \u0111\xE0i (In-flow Deflection), ph\u1EE5c v\u1EE5 >800,000 l\u01B0\u1EE3t xem/th\xE1ng v\u1EDBi t\u1EF7 l\u1EC7 t\u1EF1 gi\u1EA3i quy\u1EBFt \u0111\u1EA1t 45%."
    ],
    context: {
      intro: "Tr\u01B0\u1EDBc khi x\xE2y d\u1EF1ng Trung t\xE2m H\u1ED7 tr\u1EE3 T\u1EF1 ph\u1EE5c v\u1EE5 t\u1EADp trung, kh\xE1ch h\xE0ng v\xE0 b\u1ED9 ph\u1EADn t\u1ED5ng \u0111\xE0i ph\u1EA3i \u0111\u1ED1i m\u1EB7t v\u1EDBi 7 v\u1EA5n \u0111\u1EC1 g\xE2y l\xE3ng ph\xED l\u1EDBn:",
      challenges: [
        "Kh\xE1ch h\xE0ng kh\xF4ng t\xECm th\u1EA5y trang h\u01B0\u1EDBng d\u1EABn ch\xEDnh th\u1ED1ng tr\xEAn Google ho\u1EB7c trong \u1EE9ng d\u1EE5ng, bu\u1ED9c ph\u1EA3i g\u1ECDi t\u1ED5ng \u0111\xE0i cho m\u1ECDi th\u1EAFc m\u1EAFc nh\u1ECF.",
        "C\xE1c b\xE0i h\u01B0\u1EDBng d\u1EABn c\u0169 vi\u1EBFt b\u1EB1ng ng\xF4n ng\u1EEF k\u1EF9 thu\u1EADt n\u1ED9i b\u1ED9 kh\xF3 hi\u1EC3u, thi\u1EBFu h\xECnh \u1EA3nh minh h\u1ECDa t\u1EEBng b\u01B0\u1EDBc khi\u1EBFn ng\u01B0\u1EDDi \u0111\u1ECDc v\u1EABn ph\u1EA3i h\u1ECFi l\u1EA1i.",
        'Thanh t\xECm ki\u1EBFm c\u0169 ch\u1EC9 kh\u1EDBp t\u1EEB kh\xF3a ch\xEDnh x\xE1c t\u1EEBng ch\u1EEF (Exact Match), g\xF5 sai ch\xEDnh t\u1EA3 ho\u1EB7c d\xF9ng t\u1EEB \u0111\u1ED3ng ngh\u0129a l\xE0 tr\u1EA3 v\u1EC1 "Kh\xF4ng t\xECm th\u1EA5y k\u1EBFt qu\u1EA3".',
        "Kh\xE1ch h\xE0ng \u0111\xE3 g\u1EEDi y\xEAu c\u1EA7u h\u1ED7 tr\u1EE3 nh\u01B0ng kh\xF4ng bi\u1EBFt h\u1ED3 s\u01A1 \u0111ang \u1EDF b\u01B0\u1EDBc n\xE0o, d\u1EABn \u0111\u1EBFn g\u1ECDi/nh\u1EAFn h\u1ECFi ti\u1EBFn \u0111\u1ED9 li\xEAn t\u1EE5c nhi\u1EC1u l\u1EA7n trong ng\xE0y.",
        "T\u1EDBi 40\u201350% l\u01B0u l\u01B0\u1EE3ng ticket v\xE0 cu\u1ED9c g\u1ECDi \u0111\u1ED5 v\u1EC1 Agent thu\u1ED9c nh\xF3m c\xE2u h\u1ECFi th\xF4ng tin l\u1EB7p l\u1EA1i (FAQ), g\xE2y ngh\u1EBDn c\xE1c ca s\u1EF1 c\u1ED1 kh\u1EA9n c\u1EA5p.",
        "Th\xF4ng tin h\u01B0\u1EDBng d\u1EABn n\u1EB1m ph\xE2n t\xE1n gi\u1EEFa website, b\xE0i \u0111\u0103ng m\u1EA1ng x\xE3 h\u1ED9i v\xE0 th\xF4ng b\xE1o App, nhi\u1EC1u b\xE0i \u0111\xE3 h\u1EBFt h\u1EA1n nh\u01B0ng ch\u01B0a g\u1EE1.",
        "Thi\u1EBFu c\xF4ng c\u1EE5 \u0111o l\u01B0\u1EDDng b\xE0i vi\u1EBFt n\xE0o \u0111\u01B0\u1EE3c \u0111\u1ECDc nhi\u1EC1u, t\u1EEB kh\xF3a n\xE0o kh\xE1ch t\xECm kh\xF4ng ra \u0111\u1EC3 k\u1ECBp th\u1EDDi b\u1ED5 sung n\u1ED9i dung."
      ],
      challengeTitles: [
        "Kh\xF3 t\xECm h\u01B0\u1EDBng d\u1EABn",
        "N\u1ED9i dung kh\xF3 hi\u1EC3u",
        "T\xECm ki\u1EBFm k\xE9m nh\u1EA1y",
        "M\xF9 ti\u1EBFn \u0111\u1ED9 ticket",
        "Qu\xE1 t\u1EA3i c\xE2u h\u1ECFi l\u1EB7p",
        "Tri th\u1EE9c l\u1ED7i th\u1EDDi",
        "Thi\u1EBFu \u0111o l\u01B0\u1EDDng t\xECm"
      ],
      conclusion: "C\u1EA7n x\xE2y d\u1EF1ng Self-Service Help Center chu\u1EA9n tr\u1EA3i nghi\u1EC7m UX v\u1EDBi >650 b\xE0i vi\u1EBFt minh h\u1ECDa tr\u1EF1c quan, c\xF4ng c\u1EE5 AI Search v\xE0 C\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket t\u1EF1 \u0111\u1ED9ng 24/7."
    },
    objectives: [
      {
        title: "M\u1EE5c ti\xEAu n\u1ED9i dung & SEO",
        items: [
          "Bi\xEAn so\u1EA1n v\xE0 chu\u1EA9n h\xF3a >650 b\xE0i vi\u1EBFt h\u01B0\u1EDBng d\u1EABn \u0111a \u0111\u1ECBnh d\u1EA1ng (ch\u1EEF, \u1EA3nh ch\u1EE5p m\xE0n h\xECnh, video ng\u1EAFn) theo chu\u1EA9n ng\xF4n ng\u1EEF th\xE2n thi\u1EC7n v\xE0 chu\u1EA9n SEO.",
          "T\u1ED5 ch\u1EE9c c\xE2y danh m\u1EE5c tr\u1EF1c quan theo \u0111\xFAng h\xE0nh tr\xECnh s\u1EED d\u1EE5ng c\u1EE7a kh\xE1ch h\xE0ng thay v\xEC theo c\u01A1 c\u1EA5u ph\xF2ng ban n\u1ED9i b\u1ED9.",
          "\u0110\u01B0a 100% c\xE2u h\u1ECFi ph\u1ED5 bi\u1EBFn nh\u1EA5t l\xEAn Top t\xECm ki\u1EBFm Google v\xE0 trong \u1EE9ng d\u1EE5ng."
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu c\xF4ng ngh\u1EC7 t\u1EF1 ph\u1EE5c v\u1EE5",
        items: [
          "T\xEDch h\u1EE3p AI Search hi\u1EC3u ng\u1EEF ngh\u0129a, b\u1EAFt l\u1ED7i g\xF5 d\u1EA5u ti\u1EBFng Vi\u1EC7t v\xE0 g\u1EE3i \xFD \u0111\xFAng b\xE0i vi\u1EBFt ngay khi kh\xE1ch v\u1EEBa g\xF5 3 t\u1EEB.",
          "X\xE2y d\u1EF1ng C\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket t\u1EF1 \u0111\u1ED9ng 24/7 \u0111\u1ED3ng b\u1ED9 th\u1EDDi gian th\u1EF1c v\u1EDBi CRM k\xE8m thanh ti\u1EBFn tr\xECnh tr\u1EF1c quan.",
          '\u0110\u1EB7t n\xFAt "G\u1EE3i \xFD gi\u1EA3i ph\xE1p nhanh" th\xF4ng minh ngay tr\xEAn bi\u1EC3u m\u1EABu g\u1EEDi h\u1ED7 tr\u1EE3 \u0111\u1EC3 kh\xE1ch t\u1EF1 x\u1EED l\xFD t\u1EE9c th\xEC n\u1EBFu \u0111\xFAng v\u1EA5n \u0111\u1EC1.'
        ]
      },
      {
        title: "M\u1EE5c ti\xEAu gi\u1EA3m t\u1EA3i & chi ph\xED",
        items: [
          "Ph\u1EE5c v\u1EE5 \u1ED5n \u0111\u1ECBnh >800,000 l\u01B0\u1EE3t truy c\u1EADp h\u1EEFu \xEDch/th\xE1ng v\xE0 \u0111\u1EA1t t\u1EF7 l\u1EC7 t\u1EF1 gi\u1EA3i quy\u1EBFt (Ticket Deflection Rate) \u2265 45%.",
          '\u0110\u1EA1t t\u1EF7 l\u1EC7 \u0111\xE1nh gi\xE1 "B\xE0i vi\u1EBFt h\u1EEFu \xEDch" \u2265 85% v\xE0 gi\u1EA3m r\xF5 r\u1EC7t chi ph\xED ph\u1EE5c v\u1EE5 tr\xEAn m\u1ED7i ng\u01B0\u1EDDi d\xF9ng (Cost-to-Serve).',
          "\u0110\u1ED3ng b\u1ED9 kho tri th\u1EE9c Help Center l\xE0m ngu\u1ED3n d\u1EEF li\u1EC7u s\u1EA1ch duy nh\u1EA5t cung c\u1EA5p cho c\u1EA3 Chatbot AI v\xE0 nh\xE2n vi\xEAn CSKH."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Ph\xE2n t\xEDch nhu c\u1EA7u t\xECm ki\u1EBFm & thi\u1EBFt k\u1EBF Ki\u1EBFn tr\xFAc Th\xF4ng tin (IA)",
        intro: "S\u1EAFp x\u1EBFp l\u1EA1i to\xE0n b\u1ED9 kho c\xE2u h\u1ECFi d\u1EF1a tr\xEAn ng\xF4n ng\u1EEF v\xE0 th\xF3i quen t\xECm ki\u1EBFm th\u1EF1c t\u1EBF c\u1EE7a kh\xE1ch h\xE0ng.",
        tasks: [
          "Ph\xE2n t\xEDch d\u1EEF li\u1EC7u 6 th\xE1ng c\xE1c c\xE2u h\u1ECFi ph\u1ED5 bi\u1EBFn nh\u1EA5t t\u1EEB t\u1ED5ng \u0111\xE0i, chat, t\u1EEB kh\xF3a t\xECm ki\u1EBFm tr\xEAn web v\xE0 \u0111\xE1nh gi\xE1 App Store.",
          "Th\u1EED nghi\u1EC7m s\u1EAFp x\u1EBFp th\u1EBB (Card Sorting) c\xF9ng ng\u01B0\u1EDDi d\xF9ng th\u1EADt \u0111\u1EC3 \u0111\u1EB7t t\xEAn 8\u201310 danh m\u1EE5c l\u1EDBn d\u1EC5 hi\u1EC3u nh\u1EA5t.",
          "Lo\u1EA1i b\u1ECF bi\u1EC7t ng\u1EEF n\u1ED9i b\u1ED9, chu\u1EA9n h\xF3a b\u1ED9 t\u1EEB kh\xF3a kh\xE1ch h\xE0ng hay d\xF9ng l\xE0m ti\xEAu \u0111\u1EC1 b\xE0i vi\u1EBFt.",
          "Thi\u1EBFt k\u1EBF giao di\u1EC7n Help Center t\u01B0\u01A1ng th\xEDch ho\xE0n h\u1EA3o tr\xEAn Mobile Webview (trong App) v\xE0 Desktop.",
          "X\xE1c \u0111\u1ECBnh v\u1ECB tr\xED g\u1EAFn l\u1ED1i t\u1EAFt Help Center t\u1EA1i c\xE1c m\xE0n h\xECnh hay ph\xE1t sinh l\u1ED7i (thanh to\xE1n, \u0111\u0103ng k\xFD, giao nh\u1EADn)."
        ],
        deliverable: "B\u1EA3n \u0111\u1ED3 Ki\u1EBFn tr\xFAc Th\xF4ng tin Help Center (Information Architecture) v\xE0 Khung ph\xE2n lo\u1EA1i 650+ ch\u1EE7 \u0111\u1EC1."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Bi\xEAn so\u1EA1n 650+ b\xE0i vi\u1EBFt chu\u1EA9n SEO & tr\u1EF1c quan h\xF3a \u0111a ph\u01B0\u01A1ng ti\u1EC7n",
        intro: "Chuy\u1EC3n h\xF3a h\u01B0\u1EDBng d\u1EABn ph\u1EE9c t\u1EA1p th\xE0nh nh\u1EEFng b\u01B0\u1EDBc l\xE0m theo \u0111\u01A1n gi\u1EA3n ai c\u0169ng t\u1EF1 th\u1EF1c hi\u1EC7n \u0111\u01B0\u1EE3c.",
        tasks: [
          "Ban h\xE0nh quy chu\u1EA9n bi\xEAn t\u1EADp b\xE0i vi\u1EBFt Help Center: Ti\xEAu \u0111\u1EC1 d\u1EA1ng c\xE2u h\u1ECFi \u2192 T\xF3m t\u1EAFt 2 d\xF2ng \u2192 C\xE1c b\u01B0\u1EDBc \u0111\xE1nh s\u1ED1 k\xE8m \u1EA3nh minh h\u1ECDa m\u0169i t\xEAn \u2192 L\u01B0u \xFD ngo\u1EA1i l\u1EC7.",
          "Bi\xEAn so\u1EA1n ho\xE0n ch\u1EC9nh >650 b\xE0i vi\u1EBFt ph\u1EE7 k\xEDn 100% t\xEDnh n\u0103ng s\u1EA3n ph\u1EA9m v\xE0 ch\xEDnh s\xE1ch d\u1ECBch v\u1EE5.",
          "S\u1EA3n xu\u1EA5t th\xEAm 50 video ng\u1EAFn h\u01B0\u1EDBng d\u1EABn 30\u201360 gi\xE2y cho c\xE1c thao t\xE1c nhi\u1EC1u b\u01B0\u1EDBc nh\u01B0 x\xE1c th\u1EF1c KYC hay li\xEAn k\u1EBFt t\xE0i kho\u1EA3n.",
          "T\u1ED1i \u01B0u th\u1EBB Meta, c\u1EA5u tr\xFAc Heading, Schema FAQ v\xE0 t\u1ED1c \u0111\u1ED9 t\u1EA3i trang \u0111\u1EC3 kh\xE1ch t\xECm tr\xEAn Google ra ngay b\xE0i ch\xEDnh ch\u1EE7.",
          'Thi\u1EBFt l\u1EADp lu\u1ED3ng \u0111\xE1nh gi\xE1 "B\xE0i vi\u1EBFt n\xE0y c\xF3 gi\xFAp \xEDch cho b\u1EA1n?" k\xE8m t\xF9y ch\u1ECDn g\xF3p \xFD n\u1EBFu ch\u01B0a gi\u1EA3i quy\u1EBFt \u0111\u01B0\u1EE3c.'
        ],
        note: "M\u1ECDi b\xE0i vi\u1EBFt \u0111\u1EC1u \u0111\u01B0\u1EE3c ki\u1EC3m tra \u0111\u1ED9 d\u1EC5 \u0111\u1ECDc: c\xE2u v\u0103n t\u1ED1i \u0111a 20 ch\u1EEF, \u01B0u ti\xEAn g\u1EA1ch \u0111\u1EA7u d\xF2ng v\xE0 h\xECnh \u1EA3nh h\u01A1n \u0111o\u1EA1n v\u0103n d\xE0i.",
        deliverable: "Kho >650 b\xE0i vi\u1EBFt Help Center chu\u1EA9n SEO v\xE0 B\u1ED9 h\u01B0\u1EDBng d\u1EABn Video ng\u1EAFn \u0111a n\u1EC1n t\u1EA3ng."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "Tri\u1EC3n khai c\xF4ng c\u1EE5 t\xECm ki\u1EBFm ng\u1EEF ngh\u0129a AI Search & g\u1EE3i \xFD th\xF4ng minh",
        intro: "B\u1EA3o \u0111\u1EA3m kh\xE1ch h\xE0ng g\xF5 theo c\xE1ch di\u1EC5n \u0111\u1EA1t n\xE0o c\u0169ng t\xECm ra ngay c\xE2u tr\u1EA3 l\u1EDDi ch\xEDnh x\xE1c.",
        tasks: [
          'T\xEDch h\u1EE3p b\u1ED9 m\xE1y t\xECm ki\u1EBFm AI Search h\u1ED7 tr\u1EE3 ti\u1EBFng Vi\u1EC7t kh\xF4ng d\u1EA5u, s\u1EEDa l\u1ED7i ch\xEDnh t\u1EA3 v\xE0 hi\u1EC3u t\u1EEB \u0111\u1ED3ng ngh\u0129a (v\xED d\u1EE5 "qu\xEAn pass", "m\u1EA5t m\u1EADt kh\u1EA9u", "kh\xF4ng v\xE0o \u0111\u01B0\u1EE3c").',
          "C\u1EA5u h\xECnh t\xEDnh n\u0103ng t\u1EF1 \u0111\u1ED9ng ho\xE0n thi\u1EC7n g\u1EE3i \xFD (Autocomplete Dropdown) hi\u1EC3n th\u1ECB Top 5 b\xE0i ph\xF9 h\u1EE3p ngay khi \u0111ang g\xF5.",
          "X\xE2y d\u1EF1ng widget g\u1EE3i \xFD b\xE0i vi\u1EBFt theo ng\u1EEF c\u1EA3nh (Contextual Help): \u0111\u1EE9ng \u1EDF m\xE0n h\xECnh n\xE0o trong App s\u1EBD hi\u1EC7n s\u1EB5n 3 h\u01B0\u1EDBng d\u1EABn li\xEAn quan nh\u1EA5t.",
          "Hi\u1EC3n th\u1ECB b\u1ED9 l\u1ECDc g\u1EE3i \xFD b\xE0i gi\u1EA3i quy\u1EBFt t\u1EE9c th\xEC ngay khi kh\xE1ch \u0111i\u1EC1n ti\xEAu \u0111\u1EC1 v\xE0o form g\u1EEDi y\xEAu c\u1EA7u h\u1ED7 tr\u1EE3 (Deflection Prompt).",
          "Theo d\xF5i nh\u1EADt k\xFD c\xE1c t\u1EEB kh\xF3a t\xECm ki\u1EBFm tr\u1EA3 v\u1EC1 0 k\u1EBFt qu\u1EA3 (Zero-result Queries) h\xE0ng tu\u1EA7n \u0111\u1EC3 vi\u1EBFt b\u1ED5 sung ngay."
        ],
        deliverable: "H\u1EC7 th\u1ED1ng AI Search ti\u1EBFng Vi\u1EC7t v\xE0 T\xEDnh n\u0103ng G\u1EE3i \xFD T\u1EF1 \u0111\u1ED9ng trong lu\u1ED3ng g\u1EEDi h\u1ED7 tr\u1EE3."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "X\xE2y d\u1EF1ng C\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket & t\u1EF1 thao t\xE1c 24/7",
        intro: "X\xF3a b\u1ECF n\u1ED7i lo ch\u1EDD \u0111\u1EE3i trong im l\u1EB7ng v\xE0 gi\u1EA3m m\u1EA1nh cu\u1ED9c g\u1ECDi h\u1ECFi ti\u1EBFn \u0111\u1ED9 x\u1EED l\xFD.",
        tasks: [
          'Ph\xE1t tri\u1EC3n m\u1EE5c "Y\xEAu c\u1EA7u c\u1EE7a t\xF4i" (My Tickets) t\xEDch h\u1EE3p tr\u1EF1c ti\u1EBFp tr\xEAn Help Center v\xE0 trong \u1EE9ng d\u1EE5ng di \u0111\u1ED9ng.',
          "Hi\u1EC3n th\u1ECB thanh ti\u1EBFn tr\xECnh tr\u1EF1c quan 4 b\u01B0\u1EDBc: \u0110\xE3 ti\u1EBFp nh\u1EADn \u2192 \u0110ang ki\u1EC3m tra \u2192 \u0110ang x\u1EED l\xFD chuy\xEAn s\xE2u \u2192 \u0110\xE3 ho\xE0n t\u1EA5t k\xE8m th\u1EDDi gian d\u1EF1 ki\u1EBFn.",
          "Cho ph\xE9p kh\xE1ch h\xE0ng ch\u1EE7 \u0111\u1ED9ng b\u1ED5 sung \u1EA3nh ch\u1EE9ng t\u1EEB, tr\u1EA3 l\u1EDDi th\xEAm th\xF4ng tin ho\u1EB7c \u0111\xF3ng ticket ngay tr\xEAn c\u1ED5ng 24/7.",
          "G\u1EEDi th\xF4ng b\xE1o \u0111\u1EA9y (Push/Email/SMS) t\u1EF1 \u0111\u1ED9ng m\u1ED7i khi tr\u1EA1ng th\xE1i ticket chuy\u1EC3n sang b\u01B0\u1EDBc m\u1EDBi.",
          "T\xEDch h\u1EE3p m\u1ED9t s\u1ED1 t\xE1c v\u1EE5 t\u1EF1 ph\u1EE5c v\u1EE5 tr\u1EF1c ti\u1EBFp nh\u01B0: g\u1EEDi l\u1EA1i h\xF3a \u0111\u01A1n, tra c\u1EE9u m\xE3 giao d\u1ECBch, h\u1EE7y y\xEAu c\u1EA7u tr\xF9ng."
        ],
        deliverable: "C\u1ED5ng Tra c\u1EE9u Tr\u1EA1ng th\xE1i Ticket 24/7 \u0111\u1ED3ng b\u1ED9 Realtime v\u1EDBi CRM."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "K\u1EBFt n\u1ED1i chuy\u1EC3n ti\u1EBFp m\u01B0\u1EE3t m\xE0 t\u1EDBi Chatbot & Agent khi c\u1EA7n",
        intro: "Kh\xF4ng \u0111\u1EC3 kh\xE1ch h\xE0ng r\u01A1i v\xE0o ng\xF5 c\u1EE5t t\u1EF1 ph\u1EE5c v\u1EE5 n\u1EBFu v\u1EA5n \u0111\u1EC1 v\u01B0\u1EE3t qu\xE1 ph\u1EA1m vi b\xE0i h\u01B0\u1EDBng d\u1EABn.",
        tasks: [
          'Thi\u1EBFt k\u1EBF n\xFAt "V\u1EABn c\u1EA7n h\u1ED7 tr\u1EE3? Chat ho\u1EB7c G\u1ECDi ngay" \u0111\u1EB7t h\u1EE3p l\xFD cu\u1ED1i m\u1ED7i b\xE0i vi\u1EBFt sau khi kh\xE1ch b\u1EA5m "Ch\u01B0a h\u1EEFu \xEDch".',
          "T\u1EF1 \u0111\u1ED9ng truy\u1EC1n l\u1ECBch s\u1EED nh\u1EEFng b\xE0i vi\u1EBFt kh\xE1ch v\u1EEBa xem sang m\xE0n h\xECnh Agent ho\u1EB7c Chatbot \u0111\u1EC3 kh\xF4ng t\u01B0 v\u1EA5n l\u1EB7p l\u1EA1i.",
          "K\u1EBFt n\u1ED1i chung m\u1ED9t ngu\u1ED3n c\u01A1 s\u1EDF d\u1EEF li\u1EC7u tri th\u1EE9c gi\u1EEFa Help Center v\xE0 RAG Chatbot AI nh\u1EB1m \u0111\u1ED3ng nh\u1EA5t c\xE2u tr\u1EA3 l\u1EDDi.",
          "Ph\xE2n lu\u1ED3ng th\u1EB3ng t\u1EDBi \u0111\xFAng h\xE0ng \u0111\u1EE3i k\u1EF9 n\u0103ng t\u01B0\u01A1ng \u1EE9ng v\u1EDBi danh m\u1EE5c b\xE0i vi\u1EBFt kh\xE1ch h\xE0ng \u0111ang \u0111\u1ECDc.",
          "B\u1EA3o \u0111\u1EA3m kh\xF4ng che gi\u1EA5u k\xEAnh li\xEAn h\u1EC7 con ng\u01B0\u1EDDi cho c\xE1c tr\u01B0\u1EDDng h\u1EE3p kh\u1EA9n c\u1EA5p v\u1EC1 t\xE0i kho\u1EA3n v\xE0 l\u1EEBa \u0111\u1EA3o."
        ],
        deliverable: "Lu\u1ED3ng chuy\u1EC3n ti\u1EBFp m\u01B0\u1EE3t m\xE0 t\u1EEB Help Center sang Bot/Agent k\xE8m ng\u1EEF c\u1EA3nh b\xE0i vi\u1EBFt \u0111\xE3 \u0111\u1ECDc."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Truy\u1EC1n th\xF4ng th\xF3i quen t\u1EF1 ph\u1EE5c v\u1EE5 & t\u1ED1i \u01B0u chuy\u1EC3n \u0111\u1ED5i SEO",
        intro: 'Thay \u0111\u1ED5i th\xF3i quen "\u0111\u1EE5ng ch\xFAt l\xE0 g\u1ECDi" c\u1EE7a ng\u01B0\u1EDDi d\xF9ng sang tr\u1EA3i nghi\u1EC7m t\u1EF1 tra c\u1EE9u nhanh g\u1ECDn h\u01A1n.',
        tasks: [
          "\u0110\u01B0a li\xEAn k\u1EBFt Trung t\xE2m Tr\u1EE3 gi\xFAp v\xE0o menu ch\xEDnh c\u1EE7a App, ch\xE2n trang Website, tin nh\u1EAFn x\xE1c nh\u1EADn v\xE0 l\u1EDDi ch\xE0o IVR.",
          "Khi t\u1ED5ng \u0111\xE0i b\u1EADn, g\u1EEDi tin nh\u1EAFn SMS/Zalo k\xE8m \u0111\u01B0\u1EDDng d\u1EABn b\xE0i h\u01B0\u1EDBng d\u1EABn tr\u1EF1c ti\u1EBFp cho v\u1EA5n \u0111\u1EC1 kh\xE1ch h\xE0ng v\u1EEBa ch\u1ECDn \u1EDF IVR.",
          "G\u1EAFn th\u1EBB li\xEAn k\u1EBFt b\xE0i vi\u1EBFt Help Center v\xE0o cu\u1ED1i email/chat ph\u1EA3n h\u1ED3i c\u1EE7a Agent \u0111\u1EC3 h\u01B0\u1EDBng d\u1EABn kh\xE1ch c\xE1ch t\u1EF1 l\xE0m l\u1EA7n sau.",
          "Theo d\xF5i th\u1EE9 h\u1EA1ng t\xECm ki\u1EBFm Google c\u1EE7a c\xE1c t\u1EEB kh\xF3a h\u1ED7 tr\u1EE3 th\u01B0\u01A1ng hi\u1EC7u \u0111\u1EC3 ng\u0103n ch\u1EB7n trang gi\u1EA3 m\u1EA1o l\u1EEBa \u0111\u1EA3o.",
          "Ch\u1EA1y th\u1EED nghi\u1EC7m A/B b\u1ED1 c\u1EE5c trang ch\u1EE7 Help Center \u0111\u1EC3 t\u1ED1i \u01B0u t\u1EF7 l\u1EC7 b\u1EA5m \u0111\xFAng b\xE0i ngay t\u1EEB m\xE0n h\xECnh \u0111\u1EA7u."
        ],
        deliverable: "Chi\u1EBFn d\u1ECBch Th\xFAc \u0111\u1EA9y T\u1EF1 ph\u1EE5c v\u1EE5 \u0110a k\xEAnh v\xE0 B\u1ED9 ch\u1EC9 s\u1ED1 SEO ch\u1ED1ng trang gi\u1EA3 m\u1EA1o."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "V\u1EADn h\xE0nh Knowledge Governance & b\u1EA3o tr\xEC kho tri th\u1EE9c \u0111\u1ECBnh k\u1EF3",
        intro: "Gi\u1EEF kho 650+ b\xE0i vi\u1EBFt lu\xF4n t\u01B0\u01A1i m\u1EDBi, ch\xEDnh x\xE1c v\xE0 kh\xF4ng bao gi\u1EDD l\u1ED7i th\u1EDDi theo s\u1EA3n ph\u1EA9m.",
        tasks: [
          "Thi\u1EBFt l\u1EADp quy tr\xECnh Content Readiness: m\u1ECDi t\xEDnh n\u0103ng m\u1EDBi c\u1EE7a kh\u1ED1i Product \u0111\u1EC1u ph\u1EA3i c\xF3 b\xE0i Help Center chu\u1EA9n tr\u01B0\u1EDBc ng\xE0y ra m\u1EAFt.",
          "G\xE1n l\u1ECBch nh\u1EAFc r\xE0 so\xE1t t\u1EF1 \u0111\u1ED9ng m\u1ED7i 90 ng\xE0y (Content Review Cycle) cho t\u1EEBng c\u1EE5m b\xE0i vi\u1EBFt theo ng\u01B0\u1EDDi ph\u1EE5 tr\xE1ch.",
          'C\u1EA3i bi\xEAn ngay l\u1EADp t\u1EE9c c\xE1c b\xE0i vi\u1EBFt c\xF3 l\u01B0\u1EE3t xem cao nh\u01B0ng \u0111i\u1EC3m "H\u1EEFu \xEDch" d\u01B0\u1EDBi 75%.',
          "Theo d\xF5i ch\u1EB7t ch\u1EBD ch\u1EC9 s\u1ED1 Ticket Deflection Rate (t\u1EF7 l\u1EC7 ng\u01B0\u1EDDi \u0111\u1ECDc xong kh\xF4ng t\u1EA1o ticket trong 24h).",
          "\u0110\u1ECBnh k\u1EF3 b\xE1o c\xE1o m\u1EE9c gi\u1EA3m Cost-to-Serve v\xE0 \u0111\u1EC1 xu\u1EA5t chuy\u1EC3n \u0111\u1ED5i th\xEAm c\xE1c t\xE1c v\u1EE5 th\u1EE7 c\xF4ng sang t\u1EF1 ph\u1EE5c v\u1EE5."
        ],
        deliverable: "Quy tr\xECnh Knowledge Lifecycle Governance v\xE0 B\xE1o c\xE1o Deflection & Cost-to-Serve th\xE1ng."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n tri\u1EC3n khai theo ph\u01B0\u01A1ng ph\xE1p User-Centered Knowledge Design: l\u1EA5y d\u1EEF li\u1EC7u c\xE2u h\u1ECFi th\u1EF1c t\u1EBF l\xE0m \u0111\u1EA7u v\xE0o v\xE0 \u0111o hi\u1EC7u qu\u1EA3 b\u1EB1ng t\u1EF7 l\u1EC7 gi\u1EA3i quy\u1EBFt th\xE0nh c\xF4ng c\u1EE7a ng\u01B0\u1EDDi d\xF9ng.",
      phases: [
        { stage: "Giai \u0111o\u1EA1n 1", title: "Khai th\xE1c D\u1EEF li\u1EC7u H\u1ECFi", desc: "Ph\xE2n t\xEDch Top c\xE2u h\u1ECFi l\u1EB7p, thi\u1EBFt k\u1EBF c\xE2y danh m\u1EE5c th\xE2n thi\u1EC7n ng\u01B0\u1EDDi d\xF9ng." },
        { stage: "Giai \u0111o\u1EA1n 2", title: "Bi\xEAn t\u1EADp 650+ B\xE0i SEO", desc: "Vi\u1EBFt b\xE0i chu\u1EA9n tr\u1EF1c quan, quay video ng\u1EAFn v\xE0 t\u1ED1i \u01B0u h\xF3a t\u1EEB kh\xF3a t\xECm ki\u1EBFm." },
        { stage: "Giai \u0111o\u1EA1n 3", title: "AI Search & Ticket Portal", desc: "T\xEDch h\u1EE3p t\xECm ki\u1EBFm ng\u1EEF ngh\u0129a th\xF4ng minh v\xE0 c\u1ED5ng tra c\u1EE9u ti\u1EBFn \u0111\u1ED9 24/7." },
        { stage: "Giai \u0111o\u1EA1n 4", title: "Nh\xFAng In-App & Chuy\u1EC3n ti\u1EBFp", desc: "G\u1EAFn g\u1EE3i \xFD theo ng\u1EEF c\u1EA3nh m\xE0n h\xECnh v\xE0 k\u1EBFt n\u1ED1i truy\u1EC1n l\u1ECBch s\u1EED sang Agent." },
        { stage: "Giai \u0111o\u1EA1n 5", title: "\u0110o Deflection & B\u1EA3o tr\xEC", desc: "Theo d\xF5i Zero-result queries, c\u1EA3i bi\xEAn b\xE0i \u0111i\u1EC3m th\u1EA5p v\xE0 c\u1EADp nh\u1EADt theo Product." }
      ],
      outro: "M\u1ED7i c\u1EE5m 50 b\xE0i vi\u1EBFt m\u1EDBi \u0111\u1EC1u \u0111\u01B0\u1EE3c ki\u1EC3m th\u1EED \u0111\u1ECDc hi\u1EC3u c\xF9ng kh\xE1ch h\xE0ng th\u1EADt ho\u1EB7c nh\xE2n s\u1EF1 kh\xF4ng chuy\xEAn k\u1EF9 thu\u1EADt tr\u01B0\u1EDBc khi xu\u1EA5t b\u1EA3n."
    },
    metrics: {
      intro: "Th\xE0nh c\xF4ng c\u1EE7a Trung t\xE2m H\u1ED7 tr\u1EE3 T\u1EF1 ph\u1EE5c v\u1EE5 \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng \u0111\u1ED3ng th\u1EDDi b\u1EB1ng l\u01B0u l\u01B0\u1EE3ng h\u1EEFu \xEDch, t\u1EF7 l\u1EC7 t\u1EF1 gi\u1EA3i quy\u1EBFt v\xE0 chi ph\xED ti\u1EBFt ki\u1EC7m \u0111\u01B0\u1EE3c.",
      table: [
        { category: "Quy m\xF4 & L\u01B0u l\u01B0\u1EE3ng Ph\u1EE5c v\u1EE5", indicators: "> 650 b\xE0i vi\u1EBFt chu\u1EA9n SEO ph\u1EE5c v\u1EE5 > 800,000 l\u01B0\u1EE3t xem trang/th\xE1ng" },
        { category: "T\u1EF7 l\u1EC7 T\u1EF1 gi\u1EA3i quy\u1EBFt (Deflection)", indicators: "\u0110\u1EA1t 45% t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng t\u1EF1 x\u1EED l\xFD \u0111\u01B0\u1EE3c m\xE0 kh\xF4ng c\u1EA7n t\u1EA1o ticket/g\u1ECDi" },
        { category: "\u0110\u1ED9 h\xE0i l\xF2ng N\u1ED9i dung", indicators: '\u2265 85% l\u01B0\u1EE3t \u0111\xE1nh gi\xE1 "B\xE0i vi\u1EBFt h\u1EEFu \xEDch" tr\xEAn to\xE0n h\u1EC7 th\u1ED1ng' },
        { category: "Hi\u1EC7u qu\u1EA3 AI Search", indicators: "Gi\u1EA3m < 3% t\u1EF7 l\u1EC7 t\xECm ki\u1EBFm kh\xF4ng ra k\u1EBFt qu\u1EA3 (Zero-result Rate)" },
        { category: "Gi\u1EA3m Cu\u1ED9c g\u1ECDi H\u1ECFi ti\u1EBFn \u0111\u1ED9", indicators: "Gi\u1EA3m 60% ticket h\u1ECFi l\u1EA1i tr\u1EA1ng th\xE1i nh\u1EDD C\u1ED5ng tra c\u1EE9u 24/7" },
        { category: "T\u1ED1i \u01B0u Chi ph\xED Ph\u1EE5c v\u1EE5", indicators: "Gi\u1EA3m \u0111\xE1ng k\u1EC3 Cost-to-Serve b\xECnh qu\xE2n tr\xEAn m\u1ED7i ng\u01B0\u1EDDi d\xF9ng ho\u1EA1t \u0111\u1ED9ng" },
        { category: "\u0110\u1ED9 t\u01B0\u01A1i m\u1EDBi Tri th\u1EE9c", indicators: "100% t\xEDnh n\u0103ng m\u1EDBi c\xF3 b\xE0i h\u01B0\u1EDBng d\u1EABn tr\u01B0\u1EDBc gi\u1EDD Go-live" }
      ],
      outro: "S\u1ED1 li\u1EC7u l\u01B0u l\u01B0\u1EE3ng v\xE0 t\u1EF7 l\u1EC7 Deflection \u0111\u01B0\u1EE3c theo d\xF5i t\u1EF1 \u0111\u1ED9ng qua Google Analytics 4, Search Logs v\xE0 CRM Ticket Matching."
    },
    pmRoles: {
      intro: "V\u1EDBi vai tr\xF2 Qu\u1EA3n l\xFD Trung t\xE2m H\u1ED7 tr\u1EE3 & Tri th\u1EE9c ki\u1EBFn tr\xFAc kho tri th\u1EE9c ph\u1EE5c v\u1EE5 h\xE0ng tr\u0103m ngh\xECn ng\u01B0\u1EDDi d\xF9ng, tr\xE1ch nhi\u1EC7m g\u1ED3m:",
      items: [
        { role: "Ki\u1EBFn tr\xFAc th\xF4ng tin", desc: "Thi\u1EBFt k\u1EBF c\u1EA5u tr\xFAc Help Center tr\u1EF1c quan, d\u1EC5 t\xECm ki\u1EBFm tr\xEAn c\u1EA3 Web, Google v\xE0 Mobile App." },
        { role: "Qu\u1EA3n tr\u1ECB n\u1ED9i dung", desc: "Ban h\xE0nh chu\u1EA9n bi\xEAn t\u1EADp d\u1EC5 hi\u1EC3u v\xE0 \u0111i\u1EC1u ph\u1ED1i bi\xEAn so\u1EA1n >650 b\xE0i vi\u1EBFt chu\u1EA9n SEO." },
        { role: "T\xEDch h\u1EE3p c\xF4ng ngh\u1EC7", desc: "Ph\u1ED1i h\u1EE3p tri\u1EC3n khai AI Search ng\u1EEF ngh\u0129a v\xE0 C\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket 24/7." },
        { role: "Thi\u1EBFt k\u1EBF Deflection", desc: "\u0110\u1EB7t c\xE1c \u0111i\u1EC3m g\u1EE3i \xFD gi\u1EA3i ph\xE1p th\xF4ng minh \u0111\xFAng l\xFAc tr\u01B0\u1EDBc khi kh\xE1ch b\u1EA5m g\u1ECDi hay g\u1EEDi ticket." },
        { role: "Li\xEAn k\u1EBFt h\u1EC7 sinh th\xE1i", desc: "K\u1EBFt n\u1ED1i kho tri th\u1EE9c l\xE0m n\u1EC1n t\u1EA3ng d\u1EEF li\u1EC7u chung cho c\u1EA3 Self-Service, Chatbot AI v\xE0 Agent." },
        { role: "Ph\xE2n t\xEDch h\xE0nh vi t\xECm", desc: "Theo d\xF5i t\u1EEB kh\xF3a l\u1ED7i, t\u1EF7 l\u1EC7 tho\xE1t trang v\xE0 \u0111i\u1EC3m h\u1EEFu \xEDch \u0111\u1EC3 c\u1EA3i ti\u1EBFn li\xEAn t\u1EE5c." },
        { role: "Ki\u1EC3m so\xE1t v\xF2ng \u0111\u1EDDi", desc: "B\u1EA3o \u0111\u1EA3m 100% thay \u0111\u1ED5i t\u1EEB Product \u0111\u1EC1u \u0111\u01B0\u1EE3c ph\u1EA3n \xE1nh t\u1EE9c th\xEC l\xEAn Help Center." }
      ]
    },
    expectedOutcomes: {
      intro: "Trung t\xE2m H\u1ED7 tr\u1EE3 T\u1EF1 ph\u1EE5c v\u1EE5 tr\u1EDF th\xE0nh tuy\u1EBFn ph\xF2ng th\u1EE7 \u0111\u1EA7u ti\xEAn th\xF4ng minh v\xE0 th\xE2n thi\u1EC7n c\u1EE7a d\u1ECBch v\u1EE5 kh\xE1ch h\xE0ng:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "Chuy\u1EC3n d\u1ECBch c\u1EA5u tr\xFAc ti\u1EBFp nh\u1EADn: T\u1EF1 ph\u1EE5c v\u1EE5 x\u1EED l\xFD c\xE2u h\u1ECFi ph\u1ED5 th\xF4ng, Con ng\u01B0\u1EDDi t\u1EADp trung ca ph\u1EE9c t\u1EA1p." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "\u0110\u1EA1t 45% Ticket Deflection v\xE0 ph\u1EE5c v\u1EE5 >800,000 l\u01B0\u1EE3t xem/th\xE1ng gi\xFAp gi\u1EA3i ph\xF3ng l\u1EDBn t\u1EA3i t\u1ED5ng \u0111\xE0i." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "Agent gi\u1EA3m b\u1EDBt c\xF4ng vi\u1EC7c tr\u1EA3 l\u1EDDi l\u1EB7p l\u1EA1i nh\xE0m ch\xE1n, n\xE2ng cao gi\xE1 tr\u1ECB chuy\xEAn m\xF4n t\u01B0 v\u1EA5n s\xE2u." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "AI Search, My Tickets Portal v\xE0 RAG Chatbot d\xF9ng chung m\u1ED9t kho d\u1EEF li\u1EC7u chu\u1EA9n x\xE1c 100%." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "T\u1EF1 gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1 trong 30 gi\xE2y v\xE0o l\xFAc n\u1EEDa \u0111\xEAm m\xE0 kh\xF4ng ph\u1EA3i ch\u1EDD nh\u1EA1c ch\u1EDD t\u1ED5ng \u0111\xE0i." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "Gi\u1EA3m m\u1EA1nh Cost-to-Serve khi quy m\xF4 ng\u01B0\u1EDDi d\xF9ng t\u0103ng g\u1EA5p nhi\u1EC1u l\u1EA7n v\xE0 b\u1EA3o v\u1EC7 th\u01B0\u01A1ng hi\u1EC7u tr\xEAn Google Search." }
      ],
      outro: "H\u1EC7 th\u1ED1ng Help Center ti\u1EBFp t\u1EE5c \u0111\xF3ng vai tr\xF2 h\u1EA1t nh\xE2n tri th\u1EE9c m\u1EDF r\u1ED9ng c\xF9ng c\xE1c c\xF4ng c\u1EE5 tr\u1EE3 l\xFD AI th\u1EBF h\u1EC7 m\u1EDBi."
    },
    philosophy: {
      paragraphs: [
        "Kh\xE1ch h\xE0ng hi\u1EC7n \u0111\u1EA1i kh\xF4ng mu\u1ED1n g\u1ECDi \u0111i\u1EC7n t\u1ED5ng \u0111\xE0i \u0111\u1EC3 h\u1ECFi nh\u1EEFng vi\u1EC7c \u0111\u01A1n gi\u1EA3n \u2014 h\u1ECD ch\u1EC9 ph\u1EA3i g\u1ECDi khi doanh nghi\u1EC7p ch\u01B0a trao cho h\u1ECD m\u1ED9t c\xF4ng c\u1EE5 t\u1EF1 t\xECm ki\u1EBFm \u0111\u1EE7 nhanh, \u0111\u1EE7 d\u1EC5 hi\u1EC3u v\xE0 \u0111\xE1ng tin c\u1EADy.",
        "D\u1ECBch v\u1EE5 t\u1EF1 ph\u1EE5c v\u1EE5 xu\u1EA5t s\u1EAFc kh\xF4ng ph\u1EA3i l\xE0 d\u1EF1ng b\u1EE9c t\u01B0\u1EDDng ng\u0103n kh\xE1ch h\xE0ng g\u1EB7p nh\xE2n vi\xEAn, m\xE0 l\xE0 d\u1ECDn s\u1EB5n con \u0111\u01B0\u1EDDng cao t\u1ED1c gi\xFAp h\u1ECD t\u1EF1 \u0111i qua c\xE1c nhu c\u1EA7u \u0111\u01A1n gi\u1EA3n trong 30 gi\xE2y, \u0111\u1ED3ng th\u1EDDi lu\xF4n m\u1EDF s\u1EB5n l\u1ED1i r\u1EBD \u1EA5m \xE1p k\u1EBFt n\u1ED1i v\u1EDBi con ng\u01B0\u1EDDi ngay khi h\u1ECD th\u1EF1c s\u1EF1 c\u1EA7n.",
        "M\u1ED9t b\xE0i vi\u1EBFt r\xF5 r\xE0ng c\xF3 th\u1EC3 gi\xFAp h\xE0ng tr\u0103m ngh\xECn kh\xE1ch h\xE0ng t\u1EF1 tin l\xE0m ch\u1EE7 d\u1ECBch v\u1EE5 ch\u1EC9 b\u1EB1ng v\xE0i thao t\xE1c ch\u1EA1m."
      ],
      coreMessage: "T\u1EF1 ph\u1EE5c v\u1EE5 th\xF4ng minh, ch\u1EE7 \u0111\u1ED9ng gi\u1EA3i \u0111\xE1p, n\xE2ng t\u1EA7m tr\u1EA3i nghi\u1EC7m."
    }
  }
};

// src/data/projectSpecs/index.ts
var ALL_PROJECT_DETAILED_SPECS = {
  ...STRATEGY_AND_SOP_SPECS,
  ...CX_SPECS,
  ...TECH_SPECS,
  ...LEARNING_SPECS
};

// src/utils/projectBanner.ts
var CLOUDINARY_PROJECT_BANNER_FOLDER = "https://res.cloudinary.com/q5tpzaxk/image/upload/D%E1%BB%B1%20%C3%A1n/Banner%20card";
var CLOUDINARY_PROJECT_BANNER_BY_NAME = [
  {
    projectId: "p1_1",
    code: "1.1",
    imageName: "1.1._X\xE2y_d\u1EF1ng_Ph\xF2ng_D\u1ECBch_v\u1EE5_Kh\xE1ch_h\xE0ng.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.1._X%C3%A2y_d%E1%BB%B1ng_Ph%C3%B2ng_D%E1%BB%8Bch_v%E1%BB%A5_Kh%C3%A1ch_h%C3%A0ng.png`,
    verifiedDirectUrl: "https://i.postimg.cc/fRLM4D4K/1-1-Xay-dung-Phong-Dich-vu-Khach-hang.webp"
  },
  {
    projectId: "p1_2",
    code: "1.2",
    imageName: "1.2._Thi\u1EBFt_l\u1EADp_m\u1EE5c_ti\xEAu_ph\xF2ng_ban.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.2._Thi%E1%BA%BFt_l%E1%BA%ADp_m%E1%BB%A5c_ti%C3%AAu_ph%C3%B2ng_ban.png`,
    verifiedDirectUrl: "https://i.postimg.cc/cLHdq0qL/1-2-Thiet-lap-muc-tieu-phong-ban.webp"
  },
  {
    projectId: "p2_1",
    code: "2.1",
    imageName: "2.1._Chu\u1EA9n_h\xF3a_quy_tr\xECnh_CSKH.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/2.1._Chu%E1%BA%A9n_h%C3%B3a_quy_tr%C3%ACnh_CSKH.png`,
    verifiedDirectUrl: "https://i.postimg.cc/SKYqsdN3/2-1-Chuan-hoa-quy-trinh-CSKH.webp"
  },
  {
    projectId: "p2_2",
    code: "2.2",
    imageName: "2.2._T\u1ED1i_\u01B0u_h\xF3a_k\xEAnh_h\u1ED7_tr\u1EE3.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/2.2._T%E1%BB%91i_%C6%B0u_h%C3%B3a_k%C3%AAnh_h%E1%BB%97_tr%E1%BB%A3.png`,
    verifiedDirectUrl: "https://i.postimg.cc/VN016gk1/2-2-Toi-uu-hoa-kenh-ho-tro.webp"
  },
  {
    projectId: "p2_3",
    code: "2.3",
    imageName: "2.3._Tri\u1EC3n_khai_t\u1EF1_\u0111\u1ED9ng_h\xF3a_2.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/2.3._Tri%E1%BB%83n_khai_t%E1%BB%B1_%C4%91%E1%BB%99ng_h%C3%B3a_2.png`,
    verifiedDirectUrl: "https://i.postimg.cc/Dz4FZ6ww/2-3-Trien-khai-tu-dong-hoa-(2).webp"
  },
  {
    projectId: "p2_4",
    code: "2.4",
    imageName: "2.4._Qu\u1EA3n_l\xFD_chi\u1EBFn_d\u1ECBch_Outbound.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/2.4._Qu%E1%BA%A3n_l%C3%BD_chi%E1%BA%BFn_d%E1%BB%8Bch_Outbound.png`,
    verifiedDirectUrl: "https://i.postimg.cc/qRfrCKNK/2-4-Quan-ly-chien-dich-Outbound.webp"
  },
  {
    projectId: "p3_1",
    code: "3.1",
    imageName: "1.3._N\xE2ng_cao_tr\u1EA3i_nghi\u1EC7m_kh\xE1ch_h\xE0ng.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.3._N%C3%A2ng_cao_tr%E1%BA%A3i_nghi%E1%BB%87m_kh%C3%A1ch_h%C3%A0ng.png`,
    verifiedDirectUrl: "https://i.postimg.cc/Cx1wySy8/1-3-Nang-cao-trai-nghiem-khach-hang.webp"
  },
  {
    projectId: "p3_2",
    code: "3.2",
    imageName: "1.4._Qu\u1EA3n_l\xFD_d\u1EF1_\xE1n_CSKH.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.4._Qu%E1%BA%A3n_l%C3%BD_d%E1%BB%B1_%C3%A1n_CSKH.png`,
    verifiedDirectUrl: "https://i.postimg.cc/g2JG9m90/1-4-Quan-ly-du-an-CSKH.webp"
  },
  {
    projectId: "p3_3",
    code: "3.3",
    imageName: "1.5._Th\xFAc_\u0111\u1EA9y_c\u1EA3i_ti\u1EBFn_s\u1EA3n_ph\u1EA9m.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.5._Th%C3%BAc_%C4%91%E1%BA%A9y_c%E1%BA%A3i_ti%E1%BA%BFn_s%E1%BA%A3n_ph%E1%BA%A9m.png`,
    verifiedDirectUrl: "https://i.postimg.cc/XYz44m38/1-5-Thuc-day-cai-tien-san-pham.webp"
  },
  {
    projectId: "p3_4",
    code: "3.4",
    imageName: "1.6_Qu\u1EA3n_l\xFD_kh\u1EE7ng_ho\u1EA3ng_v\xE0_gi\u1EA3m_kh\xE1ch_h\xE0ng_r\u1EDDi_b\u1ECF.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/1.6_Qu%E1%BA%A3n_l%C3%BD_kh%E1%BB%A7ng_ho%E1%BA%A3ng_v%C3%A0_gi%E1%BA%A3m_kh%C3%A1ch_h%C3%A0ng_r%E1%BB%9Di_b%E1%BB%8F.png`,
    verifiedDirectUrl: "https://i.postimg.cc/BnV44k44/1-6-Quan-ly-khung-hoang-va-giam-khach-hang-roi-bo.webp"
  },
  {
    projectId: "p4_1",
    code: "4.1",
    imageName: "3.1._X\xE2y_d\u1EF1ng_h\u1EC7_th\u1ED1ng_CRM.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/3.1._X%C3%A2y_d%E1%BB%B1ng_h%E1%BB%87_th%E1%BB%91ng_CRM.png`,
    verifiedDirectUrl: "https://i.postimg.cc/G2kCPpDM/3-1-Xay-dung-he-thong-CRM.webp"
  },
  {
    projectId: "p4_2",
    code: "4.2",
    imageName: "3.2._Ph\xE2n_t\xEDch_B\xE1o_c\xE1o.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/3.2._Ph%C3%A2n_t%C3%ADch_B%C3%A1o_c%C3%A1o.png`,
    verifiedDirectUrl: "https://i.postimg.cc/k4xmN5SZ/3-2-Phan-tich-Bao-cao.webp"
  },
  {
    projectId: "p4_3",
    code: "4.3",
    imageName: "3.3._Kh\u1EA3o_s\xE1t_\u0110\xE1nh_gi\xE1_kh\xE1ch_h\xE0ng.jpg",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/3.3._Kh%E1%BA%A3o_s%C3%A1t_%C4%90%C3%A1nh_gi%C3%A1_kh%C3%A1ch_h%C3%A0ng.jpg`,
    verifiedDirectUrl: "https://i.postimg.cc/rmSkGpWM/3-3-Khao-sat-Danh-gia-khach-hang.webp"
  },
  {
    projectId: "p4_4",
    code: "4.4",
    imageName: "3.4._X\xE2y_d\u1EF1ng_AI_Bot.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/3.4._X%C3%A2y_d%E1%BB%B1ng_AI_Bot.png`,
    verifiedDirectUrl: "https://i.postimg.cc/wMgdwdcd/3-4-Xay-dung-AI-Bot.webp"
  },
  {
    projectId: "p5_1",
    code: "5.1",
    imageName: "4.1._Ph\xE1t_tri\u1EC3n_\u0111\xE0o_t\u1EA1o_tr\u1EF1c_tuy\u1EBFn.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/4.1._Ph%C3%A1t_tri%E1%BB%83n_%C4%91%C3%A0o_t%E1%BA%A1o_tr%E1%BB%B1c_tuy%E1%BA%BFn.png`,
    verifiedDirectUrl: "https://i.postimg.cc/1XsZvZcG/4-1-Phat-trien-dao-tao-truc-tuyen.webp"
  },
  {
    projectId: "p5_2",
    code: "5.2",
    imageName: "4.2_X\xE2y_d\u1EF1ng_khung_n\u0103ng_l\u1EF1c_v\xE0_l\u1ED9_tr\xECnh_ph\xE1t_tri\u1EC3n.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/4.2_X%C3%A2y_d%E1%BB%B1ng_khung_n%C4%83ng_l%E1%BB%B1c_v%C3%A0_l%E1%BB%99_tr%C3%ACnh_ph%C3%A1t_tri%E1%BB%83n.png`,
    verifiedDirectUrl: "https://i.postimg.cc/d3wK5Kmm/4-2-Xay-dung-khung-nang-luc-va-lo-trinh-phat-trien.webp"
  },
  {
    projectId: "p5_3",
    code: "5.3",
    imageName: "5.1._Th\xE0nh_l\u1EADp_trung_t\xE2m_h\u1ED7_tr\u1EE3.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/5.1._Th%C3%A0nh_l%E1%BA%ADp_trung_t%C3%A2m_h%E1%BB%97_tr%E1%BB%A3.png`,
    verifiedDirectUrl: "https://i.postimg.cc/Rhdx8bXR/5-1-Thanh-lap-trung-tam-ho-tro.webp"
  },
  {
    projectId: "p5_4",
    code: "5.4",
    imageName: "6.1._Kh\xE1ch_h\xE0ng_l\xE0_trung_t\xE2m.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/6.1._Kh%C3%A1ch_h%C3%A0ng_l%C3%A0_trung_t%C3%A2m.png`,
    verifiedDirectUrl: "https://i.postimg.cc/h41nffc8/6-1-Khach-hang-la-trung-tam.webp"
  },
  {
    projectId: "p5_5",
    code: "5.5",
    imageName: "6.2_Qu\u1EA3n_tr\u1ECB_s\u1EF1_thay_\u0111\u1ED5i_v\xE0_kh\u1EE7ng_ho\u1EA3ng_d\u1ECBch_v\u1EE5.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/6.2_Qu%E1%BA%A3n_tr%E1%BB%8B_s%E1%BB%B1_thay_%C4%91%E1%BB%95i_v%C3%A0_kh%E1%BB%A7ng_ho%E1%BA%A3ng_d%E1%BB%8Bch_v%E1%BB%A5.png`,
    verifiedDirectUrl: "https://i.postimg.cc/59SJ66bQ/6-2-Quan-tri-su-thay-doi-va-khung-hoang-dich-vu.webp"
  },
  {
    projectId: "p5_6",
    code: "5.6",
    imageName: "6.3_\u1EE8ng_d\u1EE5ng_tr\xED_tu\u1EC7_nh\xE2n_t\u1EA1o_n\xE2ng_cao_hi\u1EC7u_su\u1EA5t_CSKH.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/6.3_%E1%BB%A8ng_d%E1%BB%A5ng_tr%C3%AD_tu%E1%BB%87_nh%C3%A2n_t%E1%BA%A1o_n%C3%A2ng_cao_hi%E1%BB%87u_su%E1%BA%A5t_CSKH.png`,
    verifiedDirectUrl: "https://i.postimg.cc/050vbbPV/6-3-Ung-dung-tri-tue-nhan-tao-nang-cao-hieu-suat-CSKH.webp"
  },
  {
    projectId: "p2_5",
    code: "2.5",
    imageName: "2.5_Qu\u1EA3n_l\xFD_\u0111\u1ED1i_t\xE1c_thu\xEA_ngo\xE0i_ch\u0103m_s\xF3c_kh\xE1ch_h\xE0ng.png",
    folderUrl: `${CLOUDINARY_PROJECT_BANNER_FOLDER}/2.5_Qu%E1%BA%A3n_l%C3%BD_%C4%91%E1%BB%91i_t%C3%A1c_thu%C3%AA_ngo%C3%A0i_ch%C4%83m_s%C3%B3c_kh%C3%A1ch_h%C3%A0ng.png`,
    verifiedDirectUrl: "https://i.postimg.cc/3RMhDGk0/2-5-Quan-ly-doi-tac-thue-ngoai-cham-soc-khach-hang.webp"
  }
];

// src/data/projects.ts
var FEATURED_PROJECT_1_1 = {
  id: "p1_1",
  code: "1.1",
  number: "1.1",
  title: "1.1 \xB7 X\xE2y d\u1EF1ng & v\u1EADn h\xE0nh P.CSKH chuy\xEAn nghi\u1EC7p",
  subtitleEn: "Customer Service Department Establishment & Operations Management",
  tagline: "X\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng v\u1EADn h\xE0nh v\u1EEFng ch\u1EAFc \u2013 Chu\u1EA9n h\xF3a h\u1EC7 th\u1ED1ng \u2013 Ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 \u2013 N\xE2ng cao tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng.",
  groupTitle: "Chi\u1EBFn l\u01B0\u1EE3c & C\u1EA5u tr\xFAc V\u1EADn h\xE0nh CSKH",
  groupKey: "strategy",
  description: "D\u1EF1 \xE1n qu\u1EA3n tr\u1ECB t\u1ED5ng th\u1EC3 nh\u1EB1m h\xECnh th\xE0nh m\u1ED9t b\u1ED9 ph\u1EADn CSKH c\xF3 c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c r\xF5 r\xE0ng, ch\u1EE9c n\u0103ng nhi\u1EC7m v\u1EE5 \u0111\u1EA7y \u0111\u1EE7, quy tr\xECnh v\u1EADn h\xE0nh th\u1ED1ng nh\u1EA5t v\xE0 h\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 minh b\u1EA1ch; k\u1EBFt n\u1ED1i con ng\u01B0\u1EDDi, quy tr\xECnh, c\xF4ng ngh\u1EC7 v\xE0 d\u1EEF li\u1EC7u th\xE0nh m\u1ED9t m\xF4 h\xECnh v\u1EADn h\xE0nh th\u1ED1ng nh\u1EA5t.",
  phase: "Giai \u0111o\u1EA1n 1",
  progressText: "Giai \u0111o\u1EA1n 1 - \u0110\xE3 ho\xE0n thi\u1EC7n (100%)",
  progressPercent: 100,
  role: "Tr\u01B0\u1EDFng ph\xF2ng Ch\u0103m s\xF3c Kh\xE1ch h\xE0ng",
  hashtags: ["#CS_Strategy", "#Structure", "#C\u1EA5uTr\xFAc", "#L\xE3nh\u0110\u1EA1o", "#STAR_CaseStudy"],
  image: "https://i.postimg.cc/fRLM4D4K/1-1-Xay-dung-Phong-Dich-vu-Khach-hang.webp",
  mindmap: "https://i.postimg.cc/JhFcLbp9/1-1-Xay-dung-Phong-Dich-vu-Khach-hang.webp",
  quote: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng \u0111\u1EC3 v\u1EADn h\xE0nh hi\u1EC7u qu\u1EA3, ph\xE1t tri\u1EC3n con ng\u01B0\u1EDDi \u0111\u1EC3 ph\u1EE5c v\u1EE5 t\u1ED1t h\u01A1n v\xE0 l\u1EA5y tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng l\xE0m n\u1EC1n t\u1EA3ng cho s\u1EF1 ph\xE1t tri\u1EC3n b\u1EC1n v\u1EEFng.",
  star: {
    situation: "Khi doanh nghi\u1EC7p ph\xE1t tri\u1EC3n v\u1EC1 quy m\xF4 kh\xE1ch h\xE0ng, s\u1EA3n ph\u1EA9m v\xE0 k\xEAnh giao ti\u1EBFp, ho\u1EA1t \u0111\u1ED9ng CSKH \u0111\u1ED1i m\u1EB7t v\u1EDBi nhi\u1EC1u th\xE1ch th\u1EE9c: c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c v\xE0 tr\xE1ch nhi\u1EC7m ch\u01B0a ph\xE2n \u0111\u1ECBnh r\xF5; quy tr\xECnh ph\u1EE5 thu\u1ED9c kinh nghi\u1EC7m c\xE1 nh\xE2n; l\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c t\u0103ng nh\u01B0ng nh\xE2n s\u1EF1 ch\u01B0a ph\xE2n b\u1ED5 t\u1ED1i \u01B0u; th\xF4ng tin ph\xE2n t\xE1n; ch\u1EA5t l\u01B0\u1EE3ng ch\u01B0a \u0111\u1ED3ng \u0111\u1EC1u; KPI/SLA/b\xE1o c\xE1o ch\u01B0a ph\u1EA3n \xE1nh \u0111\u1EA7y \u0111\u1EE7 hi\u1EC7u qu\u1EA3 v\xE0 thi\u1EBFu c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban.",
    approach: "Gi\u1EA3i quy\u1EBFt \u0111\u1ED3ng th\u1EDDi ba b\xE0i to\xE1n c\u1ED1t l\xF5i: t\u1ED5 ch\u1EE9c \u0111\xFAng, v\u1EADn h\xE0nh chu\u1EA9n v\xE0 ki\u1EC3m so\xE1t b\u1EB1ng d\u1EEF li\u1EC7u. Tri\u1EC3n khai k\u1EBFt h\u1EE3p qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n v\u1EDBi c\u1EA3i ti\u1EBFn v\u1EADn h\xE0nh li\xEAn t\u1EE5c qua 5 giai \u0111o\u1EA1n v\xE0 7 h\u1EA1ng m\u1EE5c c\xF4ng vi\u1EC7c tr\u1ECDng t\xE2m.",
    actions: [
      { step: "H\u1EA1ng m\u1EE5c 1", title: "Kh\u1EA3o s\xE1t v\xE0 \u0111\xE1nh gi\xE1 hi\u1EC7n tr\u1EA1ng", desc: "\u0110\xE1nh gi\xE1 to\xE0n di\u1EC7n c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c, l\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c, quy tr\xECnh, h\u1EC7 th\u1ED1ng t\u1ED5ng \u0111\xE0i/CRM v\xE0 d\u1EEF li\u1EC7u v\u1EADn h\xE0nh \u0111\u1EC3 x\xE1c \u0111\u1ECBnh \u0111i\u1EC3m ngh\u1EBDn, r\u1EE7i ro v\xE0 \u0111\u1EC1 xu\u1EA5t m\xF4 h\xECnh m\u1EE5c ti\xEAu." },
      { step: "H\u1EA1ng m\u1EE5c 2", title: "Thi\u1EBFt k\u1EBF c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c v\xE0 ch\u1EE9c n\u0103ng nhi\u1EC7m v\u1EE5", desc: "Thi\u1EBFt k\u1EBF s\u01A1 \u0111\u1ED3 t\u1ED5 ch\u1EE9c, tuy\u1EBFn b\xE1o c\xE1o, ch\u1EE9c n\u0103ng t\u1EEBng nh\xF3m nghi\u1EC7p v\u1EE5, b\u1EA3n m\xF4 t\u1EA3 c\xF4ng vi\u1EC7c (JD), ma tr\u1EADn ph\xE2n quy\u1EC1n v\xE0 ph\u01B0\u01A1ng \xE1n nh\xE2n s\u1EF1 d\u1EF1 ph\xF2ng." },
      { step: "H\u1EA1ng m\u1EE5c 3", title: "X\xE2y d\u1EF1ng m\xF4 h\xECnh v\u1EADn h\xE0nh CSKH", desc: "Thi\u1EBFt l\u1EADp quy tr\xECnh ti\u1EBFp nh\u1EADn, ph\xE2n lo\u1EA1i, ph\xE2n c\xF4ng, chuy\u1EC3n c\u1EA5p (escalation), x\u1EED l\xFD s\u1EF1 c\u1ED1/khi\u1EBFu n\u1EA1i, b\xE0n giao ca v\xE0 c\u01A1 ch\u1EBF giao ban b\xE1o c\xE1o xuy\xEAn su\u1ED1t." },
      { step: "H\u1EA1ng m\u1EE5c 4", title: "Chu\u1EA9n h\xF3a quy tr\xECnh v\xE0 ti\xEAu chu\u1EA9n ph\u1EE5c v\u1EE5", desc: "X\xE2y d\u1EF1ng b\u1ED9 SOP tr\u1ECDng y\u1EBFu, th\u01B0 vi\u1EC7n k\u1ECBch b\u1EA3n giao ti\u1EBFp, bi\u1EC3u m\u1EABu, ti\xEAu chu\u1EA9n b\u1EA3o m\u1EADt d\u1EEF li\u1EC7u v\xE0 checklist ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c." },
      { step: "H\u1EA1ng m\u1EE5c 5", title: "Ho\u1EA1ch \u0111\u1ECBnh nh\xE2n s\u1EF1 v\xE0 qu\u1EA3n tr\u1ECB hi\u1EC7u su\u1EA5t", desc: "Ph\xE2n t\xEDch l\u01B0u l\u01B0\u1EE3ng theo khung gi\u1EDD, l\u1EADp k\u1EBF ho\u1EA1ch \u0111\u1ECBnh bi\xEAn, l\u1ECBch tr\u1EF1c, b\u1ED9 KPI c\u1EA5p ph\xF2ng/nh\xF3m/c\xE1 nh\xE2n, coaching v\xE0 ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 k\u1EBF th\u1EEBa." },
      { step: "H\u1EA1ng m\u1EE5c 6", title: "Thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng c\xF4ng ngh\u1EC7 h\u1ED7 tr\u1EE3", desc: "Chu\u1EA9n h\xF3a y\xEAu c\u1EA7u t\u1ED5ng \u0111\xE0i, nghi\u1EC7p v\u1EE5 CRM, k\u1EBFt n\u1ED1i \u0111a k\xEAnh, b\xE1o c\xE1o v\u1EADn h\xE0nh, c\u1EA3nh b\xE1o SLA, ph\xE2n quy\u1EC1n truy c\u1EADp v\xE0 ki\u1EC3m th\u1EED nghi\u1EC7m thu." },
      { step: "H\u1EA1ng m\u1EE5c 7", title: "\u0110\xE0o t\u1EA1o v\xE0 \u0111\u01B0a v\xE0o v\u1EADn h\xE0nh", desc: "\u0110\xE0o t\u1EA1o quy tr\xECnh, s\u1EA3n ph\u1EA9m, k\u1EF9 n\u0103ng; th\u1EF1c h\xE0nh t\xECnh hu\u1ED1ng; v\u1EADn h\xE0nh th\u1EED; theo d\xF5i tu\xE2n th\u1EE7 v\xE0 hi\u1EC7u ch\u1EC9nh tr\u01B0\u1EDBc khi v\u1EADn h\xE0nh ch\xEDnh th\u1EE9c \u1ED5n \u0111\u1ECBnh." }
    ],
    results: [
      "V\u1EC1 t\u1ED5 ch\u1EE9c & v\u1EADn h\xE0nh: C\u01A1 c\u1EA5u r\xF5 r\xE0ng, tr\xE1ch nhi\u1EC7m minh b\u1EA1ch, quy tr\xECnh th\u1ED1ng nh\u1EA5t, ki\u1EC3m so\xE1t t\u1ED1t th\u1EDDi gian x\u1EED l\xFD v\xE0 gi\u1EA3m thi\u1EC3u sai s\xF3t.",
      "V\u1EC1 nh\xE2n s\u1EF1 & c\xF4ng ngh\u1EC7: N\u0103ng l\u1EF1c chu\u1EA9n h\xF3a, hi\u1EC7u su\u1EA5t \u0111o l\u01B0\u1EDDng minh b\u1EA1ch, d\u1EEF li\u1EC7u t\u1EADp trung h\u1ED7 tr\u1EE3 truy xu\u1EA5t l\u1ECBch s\u1EED v\xE0 \u0111i\u1EC1u h\xE0nh b\u1EB1ng b\xE1o c\xE1o.",
      "V\u1EC1 kh\xE1ch h\xE0ng & doanh nghi\u1EC7p: T\u0103ng t\xEDnh nh\u1EA5t qu\xE1n ph\u1EE5c v\u1EE5, gi\u1EA3m n\u1ED7 l\u1EF1c kh\xE1ch h\xE0ng (CES) v\xE0 h\xECnh th\xE0nh n\u1EC1n t\u1EA3ng CSKH m\u1EDF r\u1ED9ng b\u1EC1n v\u1EEFng, t\u1ED1i \u01B0u chi ph\xED."
    ]
  },
  detailedSpec: {
    subtitleEn: "Customer Service Department Establishment & Operations Management",
    tagline: "X\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng v\u1EADn h\xE0nh v\u1EEFng ch\u1EAFc \u2013 Chu\u1EA9n h\xF3a h\u1EC7 th\u1ED1ng \u2013 Ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 \u2013 N\xE2ng cao tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng.",
    overview: [
      "X\xE2y d\u1EF1ng v\xE0 v\u1EADn h\xE0nh Ph\xF2ng D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng l\xE0 d\u1EF1 \xE1n qu\u1EA3n tr\u1ECB t\u1ED5ng th\u1EC3 nh\u1EB1m h\xECnh th\xE0nh m\u1ED9t b\u1ED9 ph\u1EADn CSKH c\xF3 c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c r\xF5 r\xE0ng, ch\u1EE9c n\u0103ng nhi\u1EC7m v\u1EE5 \u0111\u1EA7y \u0111\u1EE7, quy tr\xECnh v\u1EADn h\xE0nh th\u1ED1ng nh\u1EA5t v\xE0 h\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng hi\u1EC7u qu\u1EA3 minh b\u1EA1ch.",
      "D\u1EF1 \xE1n kh\xF4ng ch\u1EC9 t\u1EADp trung v\xE0o vi\u1EC7c t\u1ED5 ch\u1EE9c t\u1ED5ng \u0111\xE0i hay b\u1ED1 tr\xED nh\xE2n vi\xEAn ti\u1EBFp nh\u1EADn y\xEAu c\u1EA7u, m\xE0 h\u01B0\u1EDBng \u0111\u1EBFn x\xE2y d\u1EF1ng m\u1ED9t h\u1EC7 th\u1ED1ng d\u1ECBch v\u1EE5 c\xF3 kh\u1EA3 n\u0103ng v\u1EADn h\xE0nh \u1ED5n \u0111\u1ECBnh, ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng, t\u1ED1i \u01B0u chi ph\xED v\xE0 th\xEDch \u1EE9ng v\u1EDBi s\u1EF1 ph\xE1t tri\u1EC3n c\u1EE7a doanh nghi\u1EC7p.",
      "V\u1EDBi vai tr\xF2 Tr\u01B0\u1EDFng ph\xF2ng Ch\u0103m s\xF3c Kh\xE1ch h\xE0ng, tr\u1ECDng t\xE2m l\xE0 k\u1EBFt n\u1ED1i con ng\u01B0\u1EDDi, quy tr\xECnh, c\xF4ng ngh\u1EC7 v\xE0 d\u1EEF li\u1EC7u th\xE0nh m\u1ED9t m\xF4 h\xECnh v\u1EADn h\xE0nh th\u1ED1ng nh\u1EA5t, trong \u0111\xF3 m\u1ECDi ho\u1EA1t \u0111\u1ED9ng \u0111\u1EC1u h\u01B0\u1EDBng \u0111\u1EBFn vi\u1EC7c gi\u1EA3i quy\u1EBFt nhu c\u1EA7u kh\xE1ch h\xE0ng m\u1ED9t c\xE1ch hi\u1EC7u qu\u1EA3, k\u1ECBp th\u1EDDi v\xE0 nh\u1EA5t qu\xE1n."
    ],
    context: {
      intro: "Khi doanh nghi\u1EC7p ph\xE1t tri\u1EC3n v\u1EC1 quy m\xF4 kh\xE1ch h\xE0ng, s\u1EA3n ph\u1EA9m v\xE0 k\xEAnh giao ti\u1EBFp, ho\u1EA1t \u0111\u1ED9ng CSKH th\u01B0\u1EDDng \u0111\u1ED1i m\u1EB7t v\u1EDBi nhi\u1EC1u th\xE1ch th\u1EE9c:",
      challenges: [
        "C\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c v\xE0 tr\xE1ch nhi\u1EC7m gi\u1EEFa c\xE1c v\u1ECB tr\xED ch\u01B0a \u0111\u01B0\u1EE3c ph\xE2n \u0111\u1ECBnh r\xF5 r\xE0ng.",
        "Quy tr\xECnh x\u1EED l\xFD ph\u1EE5 thu\u1ED9c v\xE0o kinh nghi\u1EC7m c\xE1 nh\xE2n, thi\u1EBFu t\xEDnh th\u1ED1ng nh\u1EA5t v\xE0 kh\u1EA3 n\u0103ng k\u1EBF th\u1EEBa.",
        "L\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c t\u0103ng nh\u01B0ng ngu\u1ED3n l\u1EF1c nh\xE2n s\u1EF1 ch\u01B0a \u0111\u01B0\u1EE3c ph\xE2n b\u1ED5 t\u1ED1i \u01B0u.",
        "Th\xF4ng tin kh\xE1ch h\xE0ng ph\xE2n t\xE1n tr\xEAn nhi\u1EC1u h\u1EC7 th\u1ED1ng, g\xE2y kh\xF3 kh\u0103n trong vi\u1EC7c tra c\u1EE9u l\u1ECBch s\u1EED v\xE0 ph\u1ED1i h\u1EE3p x\u1EED l\xFD.",
        "Ch\u1EA5t l\u01B0\u1EE3ng ph\u1EE5c v\u1EE5 ch\u01B0a \u0111\u1ED3ng \u0111\u1EC1u gi\u1EEFa nh\xE2n vi\xEAn, nh\xF3m nghi\u1EC7p v\u1EE5 v\xE0 c\xE1c k\xEAnh h\u1ED7 tr\u1EE3.",
        "H\u1EC7 th\u1ED1ng KPI, SLA v\xE0 b\xE1o c\xE1o ch\u01B0a ph\u1EA3n \xE1nh \u0111\u1EA7y \u0111\u1EE7 hi\u1EC7u qu\u1EA3 v\u1EADn h\xE0nh.",
        "Vi\u1EC7c ph\u1ED1i h\u1EE3p gi\u1EEFa CSKH v\u1EDBi Kinh doanh, Marketing, C\xF4ng ngh\u1EC7 v\xE0 c\xE1c ph\xF2ng ban li\xEAn quan ch\u01B0a c\xF3 c\u01A1 ch\u1EBF r\xF5 r\xE0ng."
      ],
      conclusion: "T\u1EEB th\u1EF1c tr\u1EA1ng \u0111\xF3, d\u1EF1 \xE1n \u0111\u01B0\u1EE3c \u0111\u1ECBnh h\u01B0\u1EDBng gi\u1EA3i quy\u1EBFt \u0111\u1ED3ng th\u1EDDi ba b\xE0i to\xE1n c\u1ED1t l\xF5i: t\u1ED5 ch\u1EE9c \u0111\xFAng, v\u1EADn h\xE0nh chu\u1EA9n v\xE0 ki\u1EC3m so\xE1t b\u1EB1ng d\u1EEF li\u1EC7u."
    },
    objectives: [
      {
        title: "3.1. M\u1EE5c ti\xEAu t\u1ED5 ch\u1EE9c",
        items: [
          "X\xE2y d\u1EF1ng m\xF4 h\xECnh t\u1ED5 ch\u1EE9c ph\xF9 h\u1EE3p v\u1EDBi quy m\xF4 v\xE0 \u0111\u1ECBnh h\u01B0\u1EDBng ph\xE1t tri\u1EC3n c\u1EE7a doanh nghi\u1EC7p.",
          "X\xE1c \u0111\u1ECBnh r\xF5 ch\u1EE9c n\u0103ng, nhi\u1EC7m v\u1EE5, quy\u1EC1n h\u1EA1n v\xE0 tr\xE1ch nhi\u1EC7m c\u1EE7a t\u1EEBng v\u1ECB tr\xED.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p li\xEAn ph\xF2ng ban v\xE0 quy tr\xECnh chuy\u1EC3n c\u1EA5p x\u1EED l\xFD.",
          "Ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 nh\xE2n s\u1EF1 c\xF3 n\u0103ng l\u1EF1c chuy\xEAn m\xF4n v\xE0 tinh th\u1EA7n ph\u1EE5c v\u1EE5 kh\xE1ch h\xE0ng."
        ]
      },
      {
        title: "3.2. M\u1EE5c ti\xEAu v\u1EADn h\xE0nh",
        items: [
          "Chu\u1EA9n h\xF3a quy tr\xECnh ti\u1EBFp nh\u1EADn, ph\xE2n lo\u1EA1i, x\u1EED l\xFD v\xE0 ho\xE0n t\u1EA5t y\xEAu c\u1EA7u kh\xE1ch h\xE0ng.",
          "Thi\u1EBFt l\u1EADp ti\xEAu chu\u1EA9n ph\u1EE5c v\u1EE5, KPI, SLA v\xE0 c\u01A1 ch\u1EBF ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng.",
          "T\u1ED1i \u01B0u ngu\u1ED3n l\u1EF1c theo l\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c v\xE0 nhu c\u1EA7u th\u1EF1c t\u1EBF.",
          "T\u0103ng kh\u1EA3 n\u0103ng ki\u1EC3m so\xE1t ti\u1EBFn \u0111\u1ED9, h\u1EA1n ch\u1EBF t\u1ED3n \u0111\u1ECDng v\xE0 gi\u1EA3m sai s\xF3t nghi\u1EC7p v\u1EE5."
        ]
      },
      {
        title: "3.3. M\u1EE5c ti\xEAu ph\xE1t tri\u1EC3n",
        items: [
          "X\xE2y d\u1EF1ng n\u1EC1n t\u1EA3ng \u0111\u1EC3 m\u1EDF r\u1ED9ng quy m\xF4 d\u1ECBch v\u1EE5 khi doanh nghi\u1EC7p t\u0103ng tr\u01B0\u1EDFng.",
          "T\u1EA1o \u0111i\u1EC1u ki\u1EC7n t\xEDch h\u1EE3p CRM, t\u1ED5ng \u0111\xE0i, h\u1EC7 th\u1ED1ng b\xE1o c\xE1o v\xE0 t\u1EF1 \u0111\u1ED9ng h\xF3a.",
          "H\xECnh th\xE0nh v\u0103n h\xF3a c\u1EA3i ti\u1EBFn li\xEAn t\u1EE5c, l\u1EA5y tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng l\xE0m tr\u1ECDng t\xE2m."
        ]
      }
    ],
    scopeItems: [
      {
        code: "H\u1EA1ng m\u1EE5c 1",
        title: "Kh\u1EA3o s\xE1t v\xE0 \u0111\xE1nh gi\xE1 hi\u1EC7n tr\u1EA1ng",
        intro: "Ti\u1EBFn h\xE0nh \u0111\xE1nh gi\xE1 to\xE0n di\u1EC7n ho\u1EA1t \u0111\u1ED9ng CSKH tr\u01B0\u1EDBc khi thi\u1EBFt k\u1EBF m\xF4 h\xECnh v\u1EADn h\xE0nh.",
        tasks: [
          "Kh\u1EA3o s\xE1t c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c, ch\u1EE9c n\u0103ng nhi\u1EC7m v\u1EE5 v\xE0 n\u0103ng l\u1EF1c nh\xE2n s\u1EF1.",
          "Ph\xE2n t\xEDch s\u1ED1 l\u01B0\u1EE3ng kh\xE1ch h\xE0ng, l\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c, th\u1EDDi gian ph\u1EE5c v\u1EE5 v\xE0 khung gi\u1EDD cao \u0111i\u1EC3m.",
          "R\xE0 so\xE1t quy tr\xECnh, k\u1ECBch b\u1EA3n giao ti\u1EBFp, ph\u01B0\u01A1ng ph\xE1p x\u1EED l\xFD khi\u1EBFu n\u1EA1i v\xE0 c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p.",
          "\u0110\xE1nh gi\xE1 h\u1EC7 th\u1ED1ng t\u1ED5ng \u0111\xE0i, CRM, c\u01A1 s\u1EDF tri th\u1EE9c v\xE0 c\xE1c c\xF4ng c\u1EE5 h\u1ED7 tr\u1EE3.",
          "Ph\xE2n t\xEDch d\u1EEF li\u1EC7u v\u1EADn h\xE0nh \u0111\u1EC3 x\xE1c \u0111\u1ECBnh \u0111i\u1EC3m ngh\u1EBDn, r\u1EE7i ro v\xE0 c\u01A1 h\u1ED9i c\u1EA3i ti\u1EBFn."
        ],
        deliverable: "B\xE1o c\xE1o hi\u1EC7n tr\u1EA1ng, danh m\u1EE5c v\u1EA5n \u0111\u1EC1 \u01B0u ti\xEAn, ph\xE2n t\xEDch kho\u1EA3ng c\xE1ch v\xE0 \u0111\u1EC1 xu\u1EA5t m\xF4 h\xECnh m\u1EE5c ti\xEAu."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 2",
        title: "Thi\u1EBFt k\u1EBF c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c v\xE0 ch\u1EE9c n\u0103ng nhi\u1EC7m v\u1EE5",
        intro: "X\xE2y d\u1EF1ng c\u01A1 c\u1EA5u ph\xF2ng ban theo nguy\xEAn t\u1EAFc r\xF5 tr\xE1ch nhi\u1EC7m, ph\xF9 h\u1EE3p nghi\u1EC7p v\u1EE5 v\xE0 thu\u1EADn ti\u1EC7n trong qu\u1EA3n l\xFD.",
        tasks: [
          "Thi\u1EBFt k\u1EBF s\u01A1 \u0111\u1ED3 t\u1ED5 ch\u1EE9c v\xE0 tuy\u1EBFn b\xE1o c\xE1o.",
          "X\xE1c \u0111\u1ECBnh ch\u1EE9c n\u0103ng c\u1EE7a t\u1EEBng nh\xF3m nghi\u1EC7p v\u1EE5.",
          "X\xE2y d\u1EF1ng b\u1EA3n m\xF4 t\u1EA3 c\xF4ng vi\u1EC7c cho qu\u1EA3n l\xFD, tr\u01B0\u1EDFng nh\xF3m, nh\xE2n vi\xEAn, QA v\xE0 \u0111\xE0o t\u1EA1o theo nhu c\u1EA7u th\u1EF1c t\u1EBF.",
          "Thi\u1EBFt l\u1EADp ma tr\u1EADn ph\xE2n quy\u1EC1n v\xE0 tr\xE1ch nhi\u1EC7m ph\u1ED1i h\u1EE3p.",
          "X\xE1c \u0111\u1ECBnh y\xEAu c\u1EA7u n\u0103ng l\u1EF1c cho t\u1EEBng v\u1ECB tr\xED v\xE0 ph\u01B0\u01A1ng \xE1n nh\xE2n s\u1EF1 d\u1EF1 ph\xF2ng."
        ],
        note: "T\xF9y m\xF4 h\xECnh doanh nghi\u1EC7p, c\u01A1 c\u1EA5u c\xF3 th\u1EC3 bao g\u1ED3m c\xE1c nh\xF3m ti\u1EBFp nh\u1EADn t\u01B0\u01A1ng t\xE1c, x\u1EED l\xFD y\xEAu c\u1EA7u chuy\xEAn s\xE2u, qu\u1EA3n l\xFD khi\u1EBFu n\u1EA1i, ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng, \u0111\xE0o t\u1EA1o v\xE0 qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u.",
        deliverable: "S\u01A1 \u0111\u1ED3 t\u1ED5 ch\u1EE9c, b\u1ED9 m\xF4 t\u1EA3 c\xF4ng vi\u1EC7c, ma tr\u1EADn tr\xE1ch nhi\u1EC7m v\xE0 \u0111\u1ECBnh h\u01B0\u1EDBng ph\xE1t tri\u1EC3n nh\xE2n s\u1EF1."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 3",
        title: "X\xE2y d\u1EF1ng m\xF4 h\xECnh v\u1EADn h\xE0nh CSKH",
        intro: "Thi\u1EBFt k\u1EBF m\xF4 h\xECnh ho\u1EA1t \u0111\u1ED9ng t\u1EEB l\xFAc kh\xE1ch h\xE0ng ph\xE1t sinh nhu c\u1EA7u \u0111\u1EBFn khi v\u1EA5n \u0111\u1EC1 \u0111\u01B0\u1EE3c gi\u1EA3i quy\u1EBFt v\xE0 k\u1EBFt qu\u1EA3 \u0111\u01B0\u1EE3c ghi nh\u1EADn.",
        tasks: [
          "X\xE2y d\u1EF1ng quy tr\xECnh ti\u1EBFp nh\u1EADn v\xE0 ph\xE2n lo\u1EA1i y\xEAu c\u1EA7u.",
          "Thi\u1EBFt l\u1EADp nguy\xEAn t\u1EAFc ph\xE2n c\xF4ng, chuy\u1EC3n c\u1EA5p v\xE0 ph\u1ED1i h\u1EE3p x\u1EED l\xFD.",
          "X\xE1c \u0111\u1ECBnh th\u1EDDi h\u1EA1n ph\u1EA3n h\u1ED3i, th\u1EDDi h\u1EA1n gi\u1EA3i quy\u1EBFt v\xE0 c\u01A1 ch\u1EBF c\u1EA3nh b\xE1o.",
          "X\xE2y d\u1EF1ng quy tr\xECnh x\u1EED l\xFD tr\u01B0\u1EDDng h\u1EE3p ph\u1EE9c t\u1EA1p, khi\u1EBFu n\u1EA1i nghi\xEAm tr\u1ECDng v\xE0 s\u1EF1 c\u1ED1 d\u1ECBch v\u1EE5.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh b\xE0n giao gi\u1EEFa c\xE1c ca v\xE0 theo d\xF5i nh\u1EEFng y\xEAu c\u1EA7u ch\u01B0a ho\xE0n t\u1EA5t.",
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF b\xE1o c\xE1o, giao ban v\xE0 x\u1EED l\xFD v\u1EA5n \u0111\u1EC1 v\u01B0\u1EE3t th\u1EA9m quy\u1EC1n."
        ],
        deliverable: "M\xF4 h\xECnh v\u1EADn h\xE0nh, s\u01A1 \u0111\u1ED3 lu\u1ED3ng nghi\u1EC7p v\u1EE5, ma tr\u1EADn escalation v\xE0 c\u01A1 ch\u1EBF qu\u1EA3n l\xFD y\xEAu c\u1EA7u xuy\xEAn su\u1ED1t."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 4",
        title: "Chu\u1EA9n h\xF3a quy tr\xECnh v\xE0 ti\xEAu chu\u1EA9n ph\u1EE5c v\u1EE5",
        intro: "Chuy\u1EC3n kinh nghi\u1EC7m v\u1EADn h\xE0nh th\xE0nh c\xE1c ti\xEAu chu\u1EA9n c\xF3 th\u1EC3 \u0111\xE0o t\u1EA1o, \xE1p d\u1EE5ng v\xE0 ki\u1EC3m tra.",
        tasks: [
          "X\xE2y d\u1EF1ng SOP cho nh\u1EEFng nghi\u1EC7p v\u1EE5 tr\u1ECDng y\u1EBFu.",
          "Chu\u1EA9n h\xF3a k\u1ECBch b\u1EA3n giao ti\u1EBFp, h\u01B0\u1EDBng d\u1EABn x\u1EED l\xFD v\xE0 bi\u1EC3u m\u1EABu nghi\u1EC7p v\u1EE5.",
          "X\xE2y d\u1EF1ng ti\xEAu chu\u1EA9n x\xE1c minh th\xF4ng tin v\xE0 b\u1EA3o v\u1EC7 d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng.",
          "Thi\u1EBFt l\u1EADp checklist ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c.",
          "X\xE1c \u0111\u1ECBnh ti\xEAu ch\xED ho\xE0n t\u1EA5t y\xEAu c\u1EA7u v\xE0 ph\u01B0\u01A1ng ph\xE1p ki\u1EC3m tra tu\xE2n th\u1EE7.",
          "Thi\u1EBFt l\u1EADp quy tr\xECnh c\u1EADp nh\u1EADt t\xE0i li\u1EC7u khi s\u1EA3n ph\u1EA9m ho\u1EB7c ch\xEDnh s\xE1ch thay \u0111\u1ED5i."
        ],
        deliverable: "B\u1ED9 SOP, th\u01B0 vi\u1EC7n k\u1ECBch b\u1EA3n, bi\u1EC3u m\u1EABu, checklist v\xE0 h\u1EC7 th\u1ED1ng t\xE0i li\u1EC7u nghi\u1EC7p v\u1EE5."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 5",
        title: "Ho\u1EA1ch \u0111\u1ECBnh nh\xE2n s\u1EF1 v\xE0 qu\u1EA3n tr\u1ECB hi\u1EC7u su\u1EA5t",
        intro: "B\u1EA3o \u0111\u1EA3m ngu\u1ED3n l\u1EF1c ph\xF9 h\u1EE3p v\u1EDBi nhu c\u1EA7u ph\u1EE5c v\u1EE5 v\xE0 m\u1EE5c ti\xEAu ch\u1EA5t l\u01B0\u1EE3ng.",
        tasks: [
          "Ph\xE2n t\xEDch l\u01B0u l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c, th\u1EDDi gian x\u1EED l\xFD v\xE0 nhu c\u1EA7u nh\xE2n s\u1EF1 theo t\u1EEBng khung gi\u1EDD.",
          "X\xE2y d\u1EF1ng ph\u01B0\u01A1ng \xE1n \u0111\u1ECBnh bi\xEAn v\xE0 l\u1ECBch l\xE0m vi\u1EC7c.",
          "Thi\u1EBFt l\u1EADp KPI theo c\u1EA5p ph\xF2ng, nh\xF3m v\xE0 c\xE1 nh\xE2n.",
          "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF theo d\xF5i n\u0103ng su\u1EA5t, ch\u1EA5t l\u01B0\u1EE3ng v\xE0 m\u1EE9c \u0111\u1ED9 tu\xE2n th\u1EE7.",
          "T\u1ED5 ch\u1EE9c h\u1ECDp \u0111\xE1nh gi\xE1 hi\u1EC7u su\u1EA5t, coaching v\xE0 c\u1EA3i thi\u1EC7n c\xE1c ch\u1EC9 s\u1ED1 ch\u01B0a \u0111\u1EA1t.",
          "X\xE2y d\u1EF1ng k\u1EBF ho\u1EA1ch tuy\u1EC3n d\u1EE5ng, \u0111\xE0o t\u1EA1o v\xE0 ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 k\u1EBF th\u1EEBa."
        ],
        deliverable: "K\u1EBF ho\u1EA1ch \u0111\u1ECBnh bi\xEAn, l\u1ECBch tr\u1EF1c, b\u1ED9 KPI, dashboard hi\u1EC7u su\u1EA5t v\xE0 k\u1EBF ho\u1EA1ch ph\xE1t tri\u1EC3n nh\xE2n s\u1EF1."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 6",
        title: "Thi\u1EBFt l\u1EADp h\u1EC7 th\u1ED1ng c\xF4ng ngh\u1EC7 h\u1ED7 tr\u1EE3",
        intro: "T\u1ED5 ch\u1EE9c c\xE1c c\xF4ng c\u1EE5 c\u1EA7n thi\u1EBFt \u0111\u1EC3 ho\u1EA1t \u0111\u1ED9ng CSKH \u0111\u01B0\u1EE3c qu\u1EA3n l\xFD t\u1EADp trung v\xE0 c\xF3 d\u1EEF li\u1EC7u ph\u1EE5c v\u1EE5 \u0111i\u1EC1u h\xE0nh.",
        tasks: [
          "X\xE1c \u0111\u1ECBnh y\xEAu c\u1EA7u s\u1EED d\u1EE5ng t\u1ED5ng \u0111\xE0i v\xE0 h\u1EC7 th\u1ED1ng qu\u1EA3n l\xFD t\u01B0\u01A1ng t\xE1c.",
          "Thi\u1EBFt k\u1EBF y\xEAu c\u1EA7u nghi\u1EC7p v\u1EE5 CRM \u0111\u1EC3 qu\u1EA3n l\xFD h\u1ED3 s\u01A1, l\u1ECBch s\u1EED v\xE0 tr\u1EA1ng th\xE1i y\xEAu c\u1EA7u.",
          "X\xE2y d\u1EF1ng ph\u01B0\u01A1ng \xE1n k\u1EBFt n\u1ED1i gi\u1EEFa c\xE1c k\xEAnh h\u1ED7 tr\u1EE3.",
          "Thi\u1EBFt l\u1EADp b\xE1o c\xE1o v\u1EADn h\xE0nh v\xE0 c\u01A1 ch\u1EBF c\u1EA3nh b\xE1o SLA.",
          "Chu\u1EA9n h\xF3a quy\u1EC1n truy c\u1EADp, qu\u1EA3n l\xFD d\u1EEF li\u1EC7u v\xE0 ph\u01B0\u01A1ng \xE1n d\u1EF1 ph\xF2ng.",
          "Ph\u1ED1i h\u1EE3p ki\u1EC3m th\u1EED, \u0111\xE0o t\u1EA1o v\xE0 nghi\u1EC7m thu tr\u01B0\u1EDBc khi v\u1EADn h\xE0nh ch\xEDnh th\u1EE9c."
        ],
        deliverable: "B\u1ED9 y\xEAu c\u1EA7u c\xF4ng ngh\u1EC7, quy tr\xECnh s\u1EED d\u1EE5ng h\u1EC7 th\u1ED1ng, danh m\u1EE5c b\xE1o c\xE1o v\xE0 k\u1EBF ho\u1EA1ch tri\u1EC3n khai."
      },
      {
        code: "H\u1EA1ng m\u1EE5c 7",
        title: "\u0110\xE0o t\u1EA1o v\xE0 \u0111\u01B0a v\xE0o v\u1EADn h\xE0nh",
        intro: "B\u1EA3o \u0111\u1EA3m nh\xE2n s\u1EF1 c\xF3 \u0111\u1EE7 ki\u1EBFn th\u1EE9c v\xE0 c\xF4ng c\u1EE5 \u0111\u1EC3 th\u1EF1c hi\u1EC7n c\xF4ng vi\u1EC7c theo m\xF4 h\xECnh m\u1EDBi.",
        tasks: [
          "\u0110\xE0o t\u1EA1o quy tr\xECnh, s\u1EA3n ph\u1EA9m, ch\xEDnh s\xE1ch v\xE0 k\u1EF9 n\u0103ng giao ti\u1EBFp.",
          "T\u1ED5 ch\u1EE9c th\u1EF1c h\xE0nh t\xECnh hu\u1ED1ng, ki\u1EC3m tra ki\u1EBFn th\u1EE9c v\xE0 \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c.",
          "V\u1EADn h\xE0nh th\u1EED \u0111\u1EC3 ph\xE1t hi\u1EC7n l\u1ED7i quy tr\xECnh v\xE0 v\u1EA5n \u0111\u1EC1 h\u1EC7 th\u1ED1ng.",
          "Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF h\u1ED7 tr\u1EE3 nh\xE2n vi\xEAn trong giai \u0111o\u1EA1n \u0111\u1EA7u tri\u1EC3n khai.",
          "Theo d\xF5i ch\u1EA5t l\u01B0\u1EE3ng, ti\u1EBFn \u0111\u1ED9 x\u1EED l\xFD v\xE0 m\u1EE9c \u0111\u1ED9 tu\xE2n th\u1EE7.",
          "\u0110i\u1EC1u ch\u1EC9nh c\xE1c \u0111i\u1EC3m ch\u01B0a ph\xF9 h\u1EE3p tr\u01B0\u1EDBc khi chuy\u1EC3n sang v\u1EADn h\xE0nh \u1ED5n \u0111\u1ECBnh."
        ],
        deliverable: "K\u1EBF ho\u1EA1ch \u0111\xE0o t\u1EA1o, k\u1EBFt qu\u1EA3 \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c, bi\xEAn b\u1EA3n nghi\u1EC7m thu v\xE0 k\u1EBF ho\u1EA1ch v\u1EADn h\xE0nh ch\xEDnh th\u1EE9c."
      }
    ],
    methodology: {
      intro: "D\u1EF1 \xE1n \u0111\u01B0\u1EE3c tri\u1EC3n khai theo h\u01B0\u1EDBng k\u1EBFt h\u1EE3p qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n v\u1EDBi c\u1EA3i ti\u1EBFn v\u1EADn h\xE0nh li\xEAn t\u1EE5c.",
      phases: [
        {
          stage: "Giai \u0111o\u1EA1n 1",
          title: "Kh\u1EA3o s\xE1t v\xE0 x\xE1c \u0111\u1ECBnh y\xEAu c\u1EA7u",
          desc: "Thu th\u1EADp d\u1EEF li\u1EC7u, ph\u1ECFng v\u1EA5n c\xE1c b\xEAn li\xEAn quan, \u0111\xE1nh gi\xE1 hi\u1EC7n tr\u1EA1ng v\xE0 x\xE1c \u0111\u1ECBnh \u01B0u ti\xEAn."
        },
        {
          stage: "Giai \u0111o\u1EA1n 2",
          title: "Thi\u1EBFt k\u1EBF m\xF4 h\xECnh",
          desc: "X\xE2y d\u1EF1ng c\u01A1 c\u1EA5u t\u1ED5 ch\u1EE9c, quy tr\xECnh, ti\xEAu chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng, h\u1EC7 th\u1ED1ng ch\u1EC9 s\u1ED1 v\xE0 ph\u01B0\u01A1ng \xE1n c\xF4ng ngh\u1EC7."
        },
        {
          stage: "Giai \u0111o\u1EA1n 3",
          title: "Tri\u1EC3n khai v\xE0 ki\u1EC3m th\u1EED",
          desc: "Ph\xE2n c\xF4ng tr\xE1ch nhi\u1EC7m, \u0111\xE0o t\u1EA1o nh\xE2n s\u1EF1, c\u1EA5u h\xECnh h\u1EC7 th\u1ED1ng v\xE0 ki\u1EC3m th\u1EED c\xE1c t\xECnh hu\u1ED1ng nghi\u1EC7p v\u1EE5."
        },
        {
          stage: "Giai \u0111o\u1EA1n 4",
          title: "V\u1EADn h\xE0nh v\xE0 ki\u1EC3m so\xE1t",
          desc: "Theo d\xF5i KPI, SLA, ch\u1EA5t l\u01B0\u1EE3ng t\u01B0\u01A1ng t\xE1c, n\u0103ng su\u1EA5t v\xE0 c\xE1c v\u1EA5n \u0111\u1EC1 ph\xE1t sinh."
        },
        {
          stage: "Giai \u0111o\u1EA1n 5",
          title: "\u0110\xE1nh gi\xE1 v\xE0 c\u1EA3i ti\u1EBFn",
          desc: "Ph\xE2n t\xEDch nguy\xEAn nh\xE2n g\u1ED1c r\u1EC5, \u0111i\u1EC1u ch\u1EC9nh quy tr\xECnh v\xE0 chu\u1EA9n h\xF3a c\xE1c gi\u1EA3i ph\xE1p \u0111\xE3 ch\u1EE9ng minh hi\u1EC7u qu\u1EA3."
        }
      ],
      outro: "Trong qu\xE1 tr\xECnh th\u1EF1c hi\u1EC7n, c\xE1c b\xEAn li\xEAn quan c\u1EA7n th\u1ED1ng nh\u1EA5t m\u1EE5c ti\xEAu, ph\u1EA1m vi, tr\xE1ch nhi\u1EC7m, ti\xEAu ch\xED nghi\u1EC7m thu v\xE0 c\u01A1 ch\u1EBF b\xE1o c\xE1o nh\u1EB1m b\u1EA3o \u0111\u1EA3m d\u1EF1 \xE1n \u0111\u01B0\u1EE3c tri\u1EC3n khai \u0111\u1ED3ng b\u1ED9."
    },
    metrics: {
      intro: "Hi\u1EC7u qu\u1EA3 c\u1EE7a d\u1EF1 \xE1n c\u1EA7n \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng b\u1EB1ng c\xE1c ch\u1EC9 s\u1ED1 ph\xF9 h\u1EE3p v\u1EDBi m\xF4 h\xECnh d\u1ECBch v\u1EE5 v\xE0 y\xEAu c\u1EA7u kinh doanh.",
      table: [
        { category: "Kh\u1EA3 n\u0103ng \u0111\xE1p \u1EE9ng", indicators: "Service Level, ASA, t\u1EF7 l\u1EC7 cu\u1ED9c g\u1ECDi nh\u1EE1" },
        { category: "Hi\u1EC7u qu\u1EA3 x\u1EED l\xFD", indicators: "AHT, FCR, t\u1EF7 l\u1EC7 x\u1EED l\xFD \u0111\xFAng h\u1EA1n" },
        { category: "Ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5", indicators: "QA Score, t\u1EF7 l\u1EC7 l\u1ED7i nghi\u1EC7p v\u1EE5" },
        { category: "Tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng", indicators: "CSAT, NPS, CES" },
        { category: "Qu\u1EA3n tr\u1ECB t\u1ED3n \u0111\u1ECDng", indicators: "S\u1ED1 y\xEAu c\u1EA7u t\u1ED3n, tu\u1ED5i t\u1ED3n, t\u1EF7 l\u1EC7 qu\xE1 SLA" },
        { category: "Hi\u1EC7u qu\u1EA3 ngu\u1ED3n l\u1EF1c", indicators: "N\u0103ng su\u1EA5t nh\xE2n vi\xEAn, chi ph\xED tr\xEAn t\u01B0\u01A1ng t\xE1c" },
        { category: "Tu\xE2n th\u1EE7 quy tr\xECnh", indicators: "T\u1EF7 l\u1EC7 ho\xE0n th\xE0nh \u0111\xE0o t\u1EA1o, t\u1EF7 l\u1EC7 tu\xE2n th\u1EE7 SOP" }
      ],
      outro: "C\xE1c ch\u1EC9 s\u1ED1 c\u1EA7n c\xF3 \u0111\u1ECBnh ngh\u0129a, c\xF4ng th\u1EE9c, ngu\u1ED3n d\u1EEF li\u1EC7u, t\u1EA7n su\u1EA5t \u0111o l\u01B0\u1EDDng v\xE0 ng\u01B0\u1EDDi ch\u1ECBu tr\xE1ch nhi\u1EC7m. M\u1EE5c ti\xEAu c\u1EE5 th\u1EC3 \u0111\u01B0\u1EE3c thi\u1EBFt l\u1EADp d\u1EF1a tr\xEAn s\u1ED1 li\u1EC7u n\u1EC1n, n\u0103ng l\u1EF1c ngu\u1ED3n l\u1EF1c v\xE0 cam k\u1EBFt d\u1ECBch v\u1EE5 c\u1EE7a doanh nghi\u1EC7p."
    },
    pmRoles: {
      intro: "Trong vai tr\xF2 Tr\u01B0\u1EDFng ph\xF2ng Ch\u0103m s\xF3c Kh\xE1ch h\xE0ng, tr\xE1ch nhi\u1EC7m qu\u1EA3n l\xFD t\u1EADp trung v\xE0o:",
      items: [
        { role: "\u0110\u1ECBnh h\u01B0\u1EDBng", desc: "X\xE1c l\u1EADp m\u1EE5c ti\xEAu, ph\u1EA1m vi v\xE0 m\xF4 h\xECnh t\u1ED5 ch\u1EE9c ph\xF9 h\u1EE3p." },
        { role: "T\u1ED5 ch\u1EE9c", desc: "Ph\xE2n b\u1ED5 ngu\u1ED3n l\u1EF1c, giao tr\xE1ch nhi\u1EC7m v\xE0 x\xE2y d\u1EF1ng c\u01A1 ch\u1EBF ph\u1ED1i h\u1EE3p." },
        { role: "\u0110i\u1EC1u h\xE0nh", desc: "Ki\u1EC3m so\xE1t ti\u1EBFn \u0111\u1ED9, ch\u1EA5t l\u01B0\u1EE3ng, ng\xE2n s\xE1ch v\xE0 c\xE1c r\u1EE7i ro v\u1EADn h\xE0nh." },
        { role: "K\u1EBFt n\u1ED1i", desc: "Ph\u1ED1i h\u1EE3p v\u1EDBi Ban l\xE3nh \u0111\u1EA1o v\xE0 c\xE1c ph\xF2ng ban li\xEAn quan \u0111\u1EC3 x\u1EED l\xFD c\xE1c v\u1EA5n \u0111\u1EC1 li\xEAn ch\u1EE9c n\u0103ng." },
        { role: "Ph\xE1t tri\u1EC3n", desc: "\u0110\xE0o t\u1EA1o, \u0111\xE1nh gi\xE1 v\xE0 x\xE2y d\u1EF1ng \u0111\u1ED9i ng\u0169 c\xF3 kh\u1EA3 n\u0103ng v\u1EADn h\xE0nh \u0111\u1ED9c l\u1EADp." },
        { role: "C\u1EA3i ti\u1EBFn", desc: "S\u1EED d\u1EE5ng d\u1EEF li\u1EC7u v\xE0 ph\u1EA3n h\u1ED3i kh\xE1ch h\xE0ng \u0111\u1EC3 x\xE1c \u0111\u1ECBnh nguy\xEAn nh\xE2n v\xE0 n\xE2ng cao hi\u1EC7u qu\u1EA3." },
        { role: "Duy tr\xEC", desc: "B\u1EA3o \u0111\u1EA3m c\xE1c quy tr\xECnh, ti\xEAu chu\u1EA9n v\xE0 c\xF4ng c\u1EE5 ti\u1EBFp t\u1EE5c \u0111\u01B0\u1EE3c \xE1p d\u1EE5ng sau khi d\u1EF1 \xE1n ho\xE0n t\u1EA5t." }
      ]
    },
    expectedOutcomes: {
      intro: "Khi \u0111\u01B0\u1EE3c tri\u1EC3n khai \u0111\u1EA7y \u0111\u1EE7 v\xE0 ph\xF9 h\u1EE3p v\u1EDBi th\u1EF1c t\u1EBF doanh nghi\u1EC7p, d\u1EF1 \xE1n h\u01B0\u1EDBng \u0111\u1EBFn c\xE1c k\u1EBFt qu\u1EA3:",
      items: [
        { dimension: "V\u1EC1 t\u1ED5 ch\u1EE9c", desc: "C\u01A1 c\u1EA5u r\xF5 r\xE0ng, tr\xE1ch nhi\u1EC7m minh b\u1EA1ch, gi\u1EA3m ch\u1ED3ng ch\xE9o v\xE0 t\u0103ng kh\u1EA3 n\u0103ng ph\u1ED1i h\u1EE3p." },
        { dimension: "V\u1EC1 v\u1EADn h\xE0nh", desc: "Quy tr\xECnh th\u1ED1ng nh\u1EA5t, ki\u1EC3m so\xE1t t\u1ED1t h\u01A1n th\u1EDDi gian x\u1EED l\xFD, h\u1EA1n ch\u1EBF sai s\xF3t v\xE0 n\xE2ng cao kh\u1EA3 n\u0103ng \u0111\xE1p \u1EE9ng." },
        { dimension: "V\u1EC1 nh\xE2n s\u1EF1", desc: "N\u0103ng l\u1EF1c \u0111\u01B0\u1EE3c chu\u1EA9n h\xF3a, hi\u1EC7u su\u1EA5t \u0111\u01B0\u1EE3c \u0111o l\u01B0\u1EDDng v\xE0 h\xECnh th\xE0nh n\u1EC1n t\u1EA3ng ph\xE1t tri\u1EC3n \u0111\u1ED9i ng\u0169 k\u1EBF th\u1EEBa." },
        { dimension: "V\u1EC1 c\xF4ng ngh\u1EC7", desc: "D\u1EEF li\u1EC7u t\u1EADp trung h\u01A1n, t\u0103ng kh\u1EA3 n\u0103ng truy xu\u1EA5t l\u1ECBch s\u1EED kh\xE1ch h\xE0ng v\xE0 h\u1ED7 tr\u1EE3 \u0111i\u1EC1u h\xE0nh b\u1EB1ng b\xE1o c\xE1o." },
        { dimension: "V\u1EC1 kh\xE1ch h\xE0ng", desc: "T\u0103ng t\xEDnh nh\u1EA5t qu\xE1n trong ph\u1EE5c v\u1EE5, gi\u1EA3m n\u1ED7 l\u1EF1c khi t\xECm ki\u1EBFm h\u1ED7 tr\u1EE3 v\xE0 c\u1EA3i thi\u1EC7n kh\u1EA3 n\u0103ng gi\u1EA3i quy\u1EBFt v\u1EA5n \u0111\u1EC1." },
        { dimension: "V\u1EC1 doanh nghi\u1EC7p", desc: "H\xECnh th\xE0nh n\u1EC1n t\u1EA3ng CSKH c\xF3 th\u1EC3 m\u1EDF r\u1ED9ng, ki\u1EC3m so\xE1t chi ph\xED v\xE0 \u0111\xF3ng g\xF3p t\xEDch c\u1EF1c v\xE0o m\u1EE5c ti\xEAu kinh doanh d\xE0i h\u1EA1n." }
      ],
      outro: "C\xE1c k\u1EBFt qu\u1EA3 \u0111\u1ECBnh l\u01B0\u1EE3ng c\u1EA7n \u0111\u01B0\u1EE3c x\xE1c nh\u1EADn b\u1EB1ng b\xE1o c\xE1o tr\u01B0\u1EDBc v\xE0 sau tri\u1EC3n khai, d\u1EEF li\u1EC7u v\u1EADn h\xE0nh ho\u1EB7c t\xE0i li\u1EC7u nghi\u1EC7m thu th\u1EF1c t\u1EBF."
    },
    philosophy: {
      paragraphs: [
        "M\u1ED9t Ph\xF2ng D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng ho\u1EA1t \u0111\u1ED9ng t\u1ED1t kh\xF4ng ch\u1EC9 \u0111\u01B0\u1EE3c \u0111\xE1nh gi\xE1 b\u1EB1ng s\u1ED1 l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi \u0111\xE3 x\u1EED l\xFD, m\xE0 c\xF2n b\u1EB1ng kh\u1EA3 n\u0103ng gi\u1EA3i quy\u1EBFt \u0111\xFAng v\u1EA5n \u0111\u1EC1, duy tr\xEC ch\u1EA5t l\u01B0\u1EE3ng v\xE0 t\u1EA1o ra tr\u1EA3i nghi\u1EC7m \u0111\xE1ng tin c\u1EADy cho kh\xE1ch h\xE0ng.",
        "C\xF4ng ngh\u1EC7 gi\xFAp t\u0103ng t\u1ED1c \u0111\u1ED9. Quy tr\xECnh t\u1EA1o ra s\u1EF1 nh\u1EA5t qu\xE1n. D\u1EEF li\u1EC7u gi\xFAp nh\xECn th\u1EA5y v\u1EA5n \u0111\u1EC1. Nh\u01B0ng ch\xEDnh con ng\u01B0\u1EDDi v\xE0 v\u0103n h\xF3a ph\u1EE5c v\u1EE5 m\u1EDBi quy\u1EBFt \u0111\u1ECBnh c\xE1ch doanh nghi\u1EC7p \u0111\u1ED3ng h\xE0nh v\u1EDBi kh\xE1ch h\xE0ng trong nh\u1EEFng th\u1EDDi \u0111i\u1EC3m quan tr\u1ECDng.",
        "V\xEC v\u1EADy, x\xE2y d\u1EF1ng Ph\xF2ng D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng kh\xF4ng ph\u1EA3i l\xE0 ho\xE0n th\xE0nh m\u1ED9t s\u01A1 \u0111\u1ED3 t\u1ED5 ch\u1EE9c hay ban h\xE0nh m\u1ED9t b\u1ED9 quy tr\xECnh, m\xE0 l\xE0 thi\u1EBFt l\u1EADp m\u1ED9t h\u1EC7 th\u1ED1ng c\xF3 kh\u1EA3 n\u0103ng h\u1ECDc h\u1ECFi, th\xEDch \u1EE9ng v\xE0 c\u1EA3i ti\u1EBFn li\xEAn t\u1EE5c."
      ],
      coreMessage: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng \u0111\u1EC3 v\u1EADn h\xE0nh hi\u1EC7u qu\u1EA3, ph\xE1t tri\u1EC3n con ng\u01B0\u1EDDi \u0111\u1EC3 ph\u1EE5c v\u1EE5 t\u1ED1t h\u01A1n v\xE0 l\u1EA5y tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng l\xE0m n\u1EC1n t\u1EA3ng cho s\u1EF1 ph\xE1t tri\u1EC3n b\u1EC1n v\u1EEFng."
    }
  }
};
var RAW_PROJECTS_DATA = [
  FEATURED_PROJECT_1_1,
  // 8.2 - 1.2
  {
    id: "p1_2",
    code: "1.2",
    number: "1.2",
    title: "1.2 \xB7 Thi\u1EBFt l\u1EADp m\u1EE5c ti\xEAu & h\u1EC7 th\u1ED1ng KPI P.CSKH",
    groupTitle: "Chi\u1EBFn l\u01B0\u1EE3c & C\u1EA5u tr\xFAc V\u1EADn h\xE0nh CSKH",
    groupKey: "strategy",
    description: "Chu\u1EA9n h\xF3a b\u1ED9 ch\u1EC9 s\u1ED1 \u0111o l\u01B0\u1EDDng hi\u1EC7u su\u1EA5t cho to\xE0n b\u1ED9 \u0111\u1ED9i ng\u0169 >100 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp v\xE0 c\xE1c \u0111\u1ED1i t\xE1c BPO li\xEAn quan, k\u1EBFt n\u1ED1i m\u1EE5c ti\xEAu CSKH v\u1EDBi m\u1EE5c ti\xEAu kinh doanh chung.",
    phase: "Giai \u0111o\u1EA1n 1",
    progressText: "Giai \u0111o\u1EA1n 1 - \u0110ang tri\u1EC3n khai (80%)",
    progressPercent: 80,
    role: "Tr\u01B0\u1EDFng b\u1ED9 ph\u1EADn CX / \u0110i\u1EC1u h\xE0nh CSKH",
    hashtags: ["#CS_Strategy", "#OKR", "#KPI", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/cLHdq0qL/1-2-Thiet-lap-muc-tieu-phong-ban.webp",
    mindmap: "https://i.postimg.cc/VNhB8j7y/1-2-Thiet-lap-muc-tieu-phong-ban.webp",
    quote: "M\u1EE5c ti\xEAu r\xF5 r\xE0ng, d\u1EEF li\u1EC7u minh b\u1EA1ch, v\u1EADn h\xE0nh \u0111\u1ED9t ph\xE1.",
    star: {
      situation: "M\u1EE5c ti\xEAu c\u1EE7a ph\xF2ng CSKH ph\xE2n t\xE1n, ch\u01B0a \u0111\u1ED3ng b\u1ED9 v\u1EDBi m\u1EE5c ti\xEAu kinh doanh chung c\u1EE7a c\xF4ng ty; thi\u1EBFu c\xF4ng c\u1EE5 theo d\xF5i hi\u1EC7u su\u1EA5t th\u1EDDi gian th\u1EF1c cho nh\xE2n s\u1EF1. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 chuy\u1EC3n \u0111\u1ED5i t\u1EEB qu\u1EA3n l\xFD theo c\u1EA3m t\xEDnh sang qu\u1EA3n tr\u1ECB b\u1EB1ng d\u1EEF li\u1EC7u, x\xE2y d\u1EF1ng b\u1ED9 KPI/OKR c\xF4ng b\u1EB1ng, \u0111o l\u01B0\u1EDDng ch\xEDnh x\xE1c c\u1EA3 hi\u1EC7u qu\u1EA3 v\u1EADn h\xE0nh v\xE0 ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5.",
      approach: "K\u1EBFt h\u1EE3p ma tr\u1EADn KPI & OKR: \u0110\u1ED3ng b\u1ED9 m\u1EE5c ti\xEAu chi\u1EBFn l\u01B0\u1EE3c c\u1EE7a c\xF4ng ty xu\u1ED1ng t\u1EEBng c\xE1 nh\xE2n, \u0111\u1EA3m b\u1EA3o t\xEDnh minh b\u1EA1ch v\xE0 theo d\xF5i th\u1EDDi gian th\u1EF1c.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "R\xE0 so\xE1t & Th\u1ED1ng nh\u1EA5t M\u1EE5c ti\xEAu Doanh nghi\u1EC7p", desc: "L\xE0m vi\u1EC7c v\u1EDBi C-Level \u0111\u1EC3 l\xE0m r\xF5 c\xE1c \u01B0u ti\xEAn chi\u1EBFn l\u01B0\u1EE3c kinh doanh." },
        { step: "B\u01B0\u1EDBc 2", title: "Thi\u1EBFt l\u1EADp B\u1ED9 ch\u1EC9 s\u1ED1 OKR/KPI Ph\xF2ng ban", desc: "X\xE2y d\u1EF1ng b\u1ED9 ch\u1EC9 s\u1ED1 \u0111o l\u01B0\u1EDDng hi\u1EC7u su\u1EA5t v\u1EADn h\xE0nh v\xE0 ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5." },
        { step: "B\u01B0\u1EDBc 3", title: "T\xEDch h\u1EE3p Dashboard Realtime Power BI", desc: "K\u1EBFt n\u1ED1i d\u1EEF li\u1EC7u \u0111\u1EC3 theo d\xF5i ch\u1EC9 s\u1ED1 hi\u1EC7u su\u1EA5t th\u1EDDi gian th\u1EF1c c\xF4ng khai." },
        { step: "B\u01B0\u1EDBc 4", title: "Ban h\xE0nh Quy ch\u1EBF & \u0110\xE1nh gi\xE1 Hi\u1EC7u su\u1EA5t", desc: "T\u1EF1 \u0111\u1ED9ng ghi nh\u1EADn v\xE0 ch\u1EA5m \u0111i\u1EC3m n\u0103ng su\u1EA5t c\xF4ng vi\u1EC7c h\xE0ng ng\xE0y." }
      ],
      results: [
        "100% nh\xE2n s\u1EF1 ch\u1EE7 \u0111\u1ED9ng theo d\xF5i ch\u1EC9 s\u1ED1 c\xE1 nh\xE2n h\u1EB1ng ng\xE0y.",
        "Gi\u1EA3m 35% th\u1EDDi gian x\u1EED l\xFD s\u1EF1 c\u1ED1 v\u1EADn h\xE0nh ph\xE1t sinh.",
        "T\u0103ng 25% hi\u1EC7u su\u1EA5t gi\u1EA3i quy\u1EBFt ticket/ng\xE0y tr\xEAn m\u1ED7i nh\xE2n vi\xEAn."
      ]
    }
  },
  // 8.3 - 3.1
  {
    id: "p3_1",
    code: "3.1",
    number: "3.1",
    title: "3.1 \xB7 Thi\u1EBFt k\u1EBF h\xE0nh tr\xECnh tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng",
    groupTitle: "Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX Design)",
    groupKey: "cx",
    description: "Thi\u1EBFt k\u1EBF v\xE0 \u0111\u1ED3ng b\u1ED9 b\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh kh\xE1ch h\xE0ng (CJM) tr\xEAn to\xE0n b\u1ED9 h\u1EC7 th\u1ED1ng ph\u1EE5c v\u1EE5 h\xE0ng tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng, li\xEAn k\u1EBFt c\xE1c \u0111i\u1EC3m ch\u1EA1m \u0111\u1EE9t g\xE3y.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - \u0110ang tri\u1EC3n khai (90%)",
    progressPercent: 90,
    role: "Ki\u1EBFn tr\xFAc s\u01B0 & Tr\u01B0\u1EDFng nh\xF3m Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng",
    hashtags: ["#CS_Strategy", "#CXDesign", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/Cx1wySy8/1-3-Nang-cao-trai-nghiem-khach-hang.webp",
    mindmap: "https://i.postimg.cc/wBrcphW8/1-3-Nang-cao-trai-nghiem-khach-hang.webp",
    quote: "Th\u1EA5u c\u1EA3m t\u1EEBng \u0111i\u1EC3m ch\u1EA1m, n\xE2ng t\u1EA7m tr\u1EA3i nghi\u1EC7m 5 sao.",
    star: {
      situation: "H\xE0nh tr\xECnh kh\xE1ch h\xE0ng b\u1ECB \u0111\u1EE9t g\xE3y gi\u1EEFa c\xE1c k\xEAnh; kh\xE1ch h\xE0ng ph\u1EA3i l\u1EB7p l\u1EA1i th\xF4ng tin nhi\u1EC1u l\u1EA7n; thi\u1EBFu c\u01A1 ch\u1EBF l\u1EAFng nghe ph\u1EA3n h\u1ED3i th\u1EDDi gian th\u1EF1c (VoC). Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 x\xF3a b\u1ECF \u0111i\u1EC3m ngh\u1EBDn tr\u1EA3i nghi\u1EC7m t\u1EA1i c\xE1c \u0111i\u1EC3m ch\u1EA1m nh\u1EA1y c\u1EA3m, gi\u1EA3m t\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng b\u1EA5t m\xE3n (Detractor) v\xE0 t\u0103ng ch\u1EC9 s\u1ED1 trung th\xE0nh th\u01B0\u01A1ng hi\u1EC7u.",
      approach: "Thi\u1EBFt k\u1EBF CJM 6 giai \u0111o\u1EA1n: Chu\u1EA9n h\xF3a \u0111i\u1EC3m ch\u1EA1m k\u1EBFt h\u1EE3p ph\xE2n t\xEDch c\u1EA3m x\xFAc l\u1EDDi tho\u1EA1i/v\u0103n b\u1EA3n AI Sentiment Analytics v\xE0 quy tr\xECnh Closed-Loop.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "V\u1EBD B\u1EA3n \u0111\u1ED3 H\xE0nh tr\xECnh Kh\xE1ch h\xE0ng (CJM)", desc: "X\xE1c \u0111\u1ECBnh t\u1EA5t c\u1EA3 c\xE1c \u0111i\u1EC3m ch\u1EA1m v\xE0 n\u1ED7i \u0111au (pain-points) c\u1EE7a ng\u01B0\u1EDDi d\xF9ng." },
        { step: "B\u01B0\u1EDBc 2", title: "T\xEDch h\u1EE3p AI Sentiment Analytics", desc: "Ph\xE2n t\xEDch c\u1EA3m x\xFAc kh\xE1ch h\xE0ng th\u1EDDi gian th\u1EF1c qua v\u0103n b\u1EA3n v\xE0 gi\u1ECDng n\xF3i." },
        { step: "B\u01B0\u1EDBc 3", title: "Thi\u1EBFt l\u1EADp V\xF2ng l\u1EB7p Ph\u1EA3n h\u1ED3i Closed-Loop", desc: "X\u1EED l\xFD ngay l\u1EADp t\u1EE9c c\xE1c ph\u1EA3n h\u1ED3i b\u1EA5t m\xE3n c\u1EE7a Detractors." }
      ],
      results: [
        "C\u1EE9u v\xE3n 85% kh\xE1ch h\xE0ng Detractor trong v\xF2ng 15 ph\xFAt.",
        "X\xF3a b\u1ECF 100% vi\u1EC7c l\u1EB7p l\u1EA1i th\xF4ng tin khi chuy\u1EC3n k\xEAnh.",
        "N\xE2ng ch\u1EC9 s\u1ED1 CSAT chung to\xE0n h\u1EC7 th\u1ED1ng l\xEAn >96.5%."
      ]
    }
  },
  // 8.4 - 3.2
  {
    id: "p3_2",
    code: "1.3",
    number: "1.3",
    title: "1.3 \xB7 Qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n & c\u1EA3i ti\u1EBFn v\u1EADn h\xE0nh P.CSKH",
    groupTitle: "Chi\u1EBFn l\u01B0\u1EE3c & C\u1EA5u tr\xFAc V\u1EADn h\xE0nh CSKH",
    groupKey: "strategy",
    description: "\u0110i\u1EC1u h\xE0nh tr\u1EF1c ti\u1EBFp c\xE1c chu\u1ED7i d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn h\u1EA1 t\u1EA7ng v\xE0 quy tr\xECnh CSKH li\xEAn ph\xF2ng ban theo ph\u01B0\u01A1ng ph\xE1p lu\u1EADn Agile/Kanban, ki\u1EC3m so\xE1t ti\u1EBFn \u0111\u1ED9 v\xE0 kh\u1ED1i l\u01B0\u1EE3ng c\xF4ng vi\u1EC7c WIP.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - \u0110ang tri\u1EC3n khai (90%)",
    progressPercent: 90,
    role: "Qu\u1EA3n l\xFD D\u1EF1 \xE1n / Tr\u01B0\u1EDFng d\u1EF1 \xE1n CSKH",
    hashtags: ["#CS_Strategy", "#ProjectManagement", "#Agile", "#Kanban", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/g2JG9m90/1-4-Quan-ly-du-an-CSKH.webp",
    mindmap: "https://i.postimg.cc/d0fmY85g/1-4-Quan-ly-du-an-CSKH.webp",
    quote: "\u0110i\u1EC1u h\xE0nh khoa h\u1ECDc, ti\u1EBFn \u0111\u1ED9 chu\u1EA9n x\xE1c, t\u1ED1i \u01B0u gi\xE1 tr\u1ECB v\u1EADn h\xE0nh.",
    star: {
      situation: "C\xE1c s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn d\u1ECBch v\u1EE5 th\u01B0\u1EDDng xuy\xEAn tr\u1EC5 h\u1EA1n, thi\u1EBFu c\xF4ng c\u1EE5 theo d\xF5i ti\u1EBFn \u0111\u1ED9 c\xF4ng khai v\xE0 qu\u1EA3n l\xFD kh\u1ED1i l\u01B0\u1EE3ng c\xF4ng vi\u1EC7c \u0111ang th\u1EF1c hi\u1EC7n (WIP). Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 ki\u1EC3m so\xE1t xung \u0111\u1ED9t ngu\u1ED3n l\u1EF1c gi\u1EEFa v\u1EADn h\xE0nh h\xE0ng ng\xE0y v\xE0 tri\u1EC3n khai d\u1EF1 \xE1n, \u0111\u1EA3m b\u1EA3o ho\xE0n th\xE0nh \u0111\xFAng ti\u1EBFn \u0111\u1ED9 m\xE0 kh\xF4ng ph\xE1t sinh th\xEAm chi ph\xED.",
      approach: "\xC1p d\u1EE5ng Agile/Kanban & Tr\u1EF1c quan h\xF3a c\xF4ng vi\u1EC7c: X\xE2y d\u1EF1ng Project Charter chu\u1EA9n ch\u1EC9nh, qu\u1EA3n l\xFD lu\u1ED3ng c\xF4ng vi\u1EC7c minh b\u1EA1ch qua Trello/Jira \u0111\u1EC3 t\u1ED1i \u01B0u th\u1EDDi gian ho\xE0n th\xE0nh (lead time).",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Thi\u1EBFt l\u1EADp Project Charter & Ph\xE2n \u0111\u1ECBnh M\u1EE5c ti\xEAu", desc: "X\xE1c \u0111\u1ECBnh r\xF5 ph\u1EA1m vi, m\u1EE5c ti\xEAu, ngu\u1ED3n l\u1EF1c v\xE0 k\u1EF3 v\u1ECDng k\u1EBFt qu\u1EA3 cho t\u1EEBng s\xE1ng ki\u1EBFn c\u1EA3i ti\u1EBFn." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng B\u1EA3ng Kanban tr\xEAn Trello/Jira", desc: "Tr\u1EF1c quan h\xF3a lu\u1ED3ng c\xF4ng vi\u1EC7c t\u1EEB Backlog, In Progress \u0111\u1EBFn Done; thi\u1EBFt l\u1EADp gi\u1EDBi h\u1EA1n c\xF4ng vi\u1EC7c \u0111ang l\xE0m (WIP Limit)." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh Nh\u1ECBp \u0111i\u1EC1u h\xE0nh Daily Standup & Sprint Review", desc: "H\u1ECDp nhanh h\xE0ng ng\xE0y \u0111\u1EC3 th\xE1o g\u1EE1 \u0111i\u1EC3m ngh\u1EBDn v\xE0 \u0111\xE1nh gi\xE1 ti\u1EBFn \u0111\u1ED9 theo t\u1EEBng chu k\u1EF3 ng\u1EAFn (Sprint)." },
        { step: "B\u01B0\u1EDBc 4", title: "Ki\u1EC3m so\xE1t R\u1EE7i ro & Xung \u0111\u1ED9t Ngu\u1ED3n l\u1EF1c", desc: "C\xE2n \u0111\u1ED1i kh\u1ED1i l\u01B0\u1EE3ng c\xF4ng vi\u1EC7c gi\u1EEFa ca tr\u1EF1c v\u1EADn h\xE0nh v\xE0 nhi\u1EC7m v\u1EE5 d\u1EF1 \xE1n \u0111\u1EC3 tr\xE1nh qu\xE1 t\u1EA3i nh\xE2n s\u1EF1." },
        { step: "B\u01B0\u1EDBc 5", title: "B\xE1o c\xE1o Ti\u1EBFn \u0111\u1ED9 & \u0110\xE1nh gi\xE1 Hi\u1EC7u qu\u1EA3 Giai \u0111o\u1EA1n", desc: "C\u1EADp nh\u1EADt ch\u1EC9 s\u1ED1 ho\xE0n th\xE0nh c\xF4ng khai cho ban l\xE3nh \u0111\u1EA1o v\xE0 c\xE1c b\xEAn li\xEAn quan." },
        { step: "B\u01B0\u1EDBc 6", title: "T\u1ED5ng k\u1EBFt D\u1EF1 \xE1n & Chu\u1EA9n h\xF3a B\xE0i h\u1ECDc Kinh nghi\u1EC7m (Retrospective)", desc: "\u0110\xF3ng g\xF3i quy tr\xECnh, chuy\u1EC3n giao t\xE0i s\u1EA3n tri th\u1EE9c cho \u0111\u1ED9i ng\u0169 v\u1EADn h\xE0nh d\xE0i h\u1EA1n." }
      ],
      results: [
        "Tri\u1EC3n khai th\xE0nh c\xF4ng 15+ d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn li\xEAn ph\xF2ng ban kh\xF4ng tr\u1EC5 h\u1EA1n.",
        "R\xFAt ng\u1EAFn chu k\u1EF3 ho\xE0n th\xE0nh t\xEDnh n\u0103ng t\u1EEB 60 ng\xE0y xu\u1ED1ng 18 ng\xE0y (gi\u1EA3m 70% th\u1EDDi gian lead time).",
        "Chu\u1EA9n h\xF3a n\u0103ng l\u1EF1c qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n d\u1ECBch v\u1EE5, n\xE2ng cao t\xEDnh linh ho\u1EA1t cho to\xE0n b\u1ED9 ph\xF2ng ban."
      ]
    }
  },
  // 8.5 - 3.3
  {
    id: "p3_3",
    code: "3.2",
    number: "3.2",
    title: "3.2 \xB7 Ph\xE2n t\xEDch ph\u1EA3n h\u1ED3i & c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m",
    groupTitle: "Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX Design)",
    groupKey: "cx",
    description: "X\xE2y d\u1EF1ng c\u1EA7u n\u1ED1i t\u01B0\u01A1ng t\xE1c d\u1EEF li\u1EC7u gi\u1EEFa ph\xF2ng CSKH, Product v\xE0 IT Team nh\u1EB1m \u0111\u1ECBnh l\u01B0\u1EE3ng c\xE1c pain-point ng\u01B0\u1EDDi d\xF9ng v\xE0 th\xFAc \u0111\u1EA9y c\u1EA3i ti\u1EBFn s\u1EA3n ph\u1EA9m.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - \u0110ang tri\u1EC3n khai (82%)",
    progressPercent: 82,
    role: "Tr\u01B0\u1EDFng nh\xF3m Chi\u1EBFn l\u01B0\u1EE3c Ti\u1EBFng n\xF3i Kh\xE1ch h\xE0ng",
    hashtags: ["#CS_Strategy", "#VoiceOfCustomer", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/XYz44m38/1-5-Thuc-day-cai-tien-san-pham.webp",
    mindmap: "https://i.postimg.cc/hGYbB9Cc/1-5-Thuc-day-cai-tien-san-pham.webp",
    quote: "L\u1EAFng nghe ti\u1EBFng n\xF3i th\u1EF1c \u0111\u1ECBa, li\xEAn t\u1EE5c ho\xE0n thi\u1EC7n s\u1EA3n ph\u1EA9m.",
    star: {
      situation: "Ph\xF2ng CSKH ti\u1EBFp nh\u1EADn r\u1EA5t nhi\u1EC1u ph\u1EA3n h\u1ED3i v\u1EC1 l\u1ED7i s\u1EA3n ph\u1EA9m nh\u01B0ng d\u1EEF li\u1EC7u n\xE0y b\u1ECB b\u1ECF ng\u1ECF, kh\xF4ng \u0111\u01B0\u1EE3c ph\u1EA3n h\u1ED3i l\u1EA1i cho kh\u1ED1i S\u1EA3n ph\u1EA9m (Product) \u0111\u1EC3 c\u1EA3i ti\u1EBFn. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 ph\xE2n lo\u1EA1i v\xE0 \u0111\u1ECBnh l\u01B0\u1EE3ng ch\xEDnh x\xE1c c\xE1c 'pain-point' c\u1EE7a ng\u01B0\u1EDDi d\xF9ng \u0111\u1EC3 thuy\u1EBFt ph\u1EE5c kh\u1ED1i S\u1EA3n ph\u1EA9m \u01B0u ti\xEAn x\u1EED l\xFD c\xE1c l\u1ED7i \u1EA3nh h\u01B0\u1EDFng l\u1EDBn nh\u1EA5t.",
      approach: "V\xF2ng l\u1EB7p ph\u1EA3n h\u1ED3i VoC (Closed-Loop VoC): G\u1EAFn nh\xE3n ph\xE2n lo\u1EA1i l\u1ED7i t\u1EF1 \u0111\u1ED9ng tr\xEAn CRM v\xE0 t\u1ED5 ch\u1EE9c h\u1ECDp giao ban \u0111\u1ECBnh k\u1EF3 tu\u1EA7n gi\u1EEFa CSKH v\xE0 Product Team.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Chu\u1EA9n h\xF3a h\u1EC7 th\u1ED1ng nh\xE3n l\u1ED7i VoC tr\xEAn CRM", desc: "Ph\xE2n lo\u1EA1i chi ti\u1EBFt c\xE1c nh\xF3m s\u1EF1 c\u1ED1 theo t\xEDnh n\u0103ng v\xE0 tr\u1EA3i nghi\u1EC7m ng\u01B0\u1EDDi d\xF9ng." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng Dashboard VoC \u0111\u1ECBnh l\u01B0\u1EE3ng th\u1EDDi gian th\u1EF1c", desc: "Theo d\xF5i t\u1EA7n su\u1EA5t v\xE0 m\u1EE9c \u0111\u1ED9 \u1EA3nh h\u01B0\u1EDFng c\u1EE7a t\u1EEBng l\u1ED7i s\u1EA3n ph\u1EA9m." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh c\u01A1 ch\u1EBF giao ban \u0111\u1ECBnh k\u1EF3 CSKH - Product", desc: "Th\u1ED1ng nh\u1EA5t danh s\xE1ch \u01B0u ti\xEAn c\u1EA3i ti\u1EBFn k\u1EF9 thu\u1EADt theo t\u1EEBng chu k\u1EF3 Sprint." }
      ],
      results: [
        "Kh\u1EAFc ph\u1EE5c h\u01A1n 200 \u0111i\u1EC3m ngh\u1EBDn UX/UI trong n\u0103m.",
        "Gi\u1EA3m 40% l\u01B0\u1EE3ng ticket li\xEAn quan \u0111\u1EBFn l\u1ED7i h\u1EC7 th\u1ED1ng.",
        "R\xFAt ng\u1EAFn th\u1EDDi gian ph\xE1t hi\u1EC7n l\u1ED7i di\u1EC7n r\u1ED9ng xu\u1ED1ng <15 ph\xFAt."
      ]
    }
  },
  // 8.6 - 3.4
  {
    id: "p3_4",
    code: "3.3",
    number: "3.3",
    title: "3.3 \xB7 \u1EE8ng ph\xF3 kh\u1EE7ng ho\u1EA3ng & gi\u1EA3m r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5",
    groupTitle: "Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX Design)",
    groupKey: "cx",
    description: "X\xE2y d\u1EF1ng c\u01A1 ch\u1EBF ph\u1EA3n \u1EE9ng kh\u1EA9n c\u1EA5p cho Contact Center v\xE0 ph\u1ED1i h\u1EE3p c\xF9ng PR/Ph\xE1p l\xFD \u0111\u1EC3 x\u1EED l\xFD gi\xE1n \u0111o\u1EA1n h\u1EC7 th\u1ED1ng l\u1EDBn, gi\u1EA3m t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - \u0110\xE3 ho\xE0n thi\u1EC7n (100%)",
    progressPercent: 100,
    role: "Ch\u1EC9 huy \u1EE8ng ph\xF3 Kh\u1EE7ng ho\u1EA3ng D\u1ECBch v\u1EE5",
    hashtags: ["#CSStrategy", "#CrisisManagement", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/BnV44k44/1-6-Quan-ly-khung-hoang-va-giam-khach-hang-roi-bo.webp",
    mindmap: "https://i.ibb.co/nMJCLcjz/1-6-Qu-n-l-kh-ng-ho-ng-v-gi-m-kh-ch-h-ng-r-i-b.jpg",
    quote: "B\u1EA3n l\u0129nh tr\u01B0\u1EDBc s\xF3ng gi\xF3, b\u1EA3o v\u1EC7 tr\u1ECDn v\u1EB9n ni\u1EC1m tin th\u01B0\u01A1ng hi\u1EC7u.",
    star: {
      situation: "C\xE1c s\u1EF1 c\u1ED1 gi\xE1n \u0111o\u1EA1n h\u1EC7 th\u1ED1ng l\u1EDBn g\xE2y tr\xE0n t\u1ED5ng \u0111\xE0i, nguy c\u01A1 b\xF9ng n\u1ED5 kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng v\xE0 gia t\u0103ng t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5 (Churn Rate). Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 x\u1EED l\xFD kh\u1ED1i l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi/tin nh\u1EAFn t\u0103ng g\u1EA5p 20 l\u1EA7n b\xECnh th\u01B0\u1EDDng trong th\u1EDDi gian c\u1EF1c ng\u1EAFn; \u1ED5n \u0111\u1ECBnh t\xE2m l\xFD ng\u01B0\u1EDDi d\xF9ng v\xE0 gi\u1EEF v\u1EEFng uy t\xEDn th\u01B0\u01A1ng hi\u1EC7u.",
      approach: "M\xF4 h\xECnh War-Room & D\u1EF1 b\xE1o AI Churn: Thi\u1EBFt l\u1EADp ph\xF2ng \u1EE9ng ph\xF3 kh\u1EA9n c\u1EA5p, \u0111\u1EA9y th\xF4ng b\xE1o t\u1EF1 \u0111\u1ED9ng qua Smart IVR/App v\xE0 \u1EE9ng d\u1EE5ng thu\u1EADt to\xE1n AI Churn Prediction \u0111\u1EC3 gi\u1EEF ch\xE2n nh\xF3m r\u1EE7i ro cao.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "K\xEDch ho\u1EA1t War-Room \u1EE9ng ph\xF3 s\u1EF1 c\u1ED1 trong 10 ph\xFAt", desc: "Th\u1ED1ng nh\u1EA5t th\xF4ng \u0111i\u1EC7p ph\xE1t ng\xF4n gi\u1EEFa CSKH, PR v\xE0 Ph\xE1p l\xFD." },
        { step: "B\u01B0\u1EDBc 2", title: "Ph\xE1t th\xF4ng b\xE1o ch\u1EE7 \u0111\u1ED9ng qua Smart IVR v\xE0 App Push", desc: "Gi\u1EA3m \xE1p l\u1EF1c ngh\u1EBDn m\xE1y t\u1ED5ng \u0111\xE0i b\u1EB1ng th\xF4ng tin c\u1EADp nh\u1EADt t\u1EF1 \u0111\u1ED9ng." },
        { step: "B\u01B0\u1EDBc 3", title: "Tri\u1EC3n khai k\u1ECBch b\u1EA3n \u0111\u1EC1n b\xF9 v\xE0 ch\u0103m s\xF3c nh\xF3m r\u1EE7i ro", desc: "Ch\u1EE7 \u0111\u1ED9ng li\xEAn h\u1EC7 tri \xE2n v\xE0 gi\u1EA3i t\u1ECFa b\u1EA5t m\xE3n cho nh\xF3m kh\xE1ch h\xE0ng VIP/Detractor." }
      ],
      results: [
        "K\xEDch ho\u1EA1t War-Room trong 10 ph\xFAt; x\u1EED l\xFD 100% s\u1EF1 c\u1ED1 l\u1EDBn kh\xF4ng \u0111\u1EC3 ph\xE1t sinh kh\u1EE7ng ho\u1EA3ng truy\u1EC1n th\xF4ng.",
        "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 r\u1EDDi b\u1ECF d\u1ECBch v\u1EE5 sau s\u1EF1 c\u1ED1 l\u1EDBn."
      ]
    }
  },
  // 8.7 - 2.1
  {
    id: "p2_1",
    code: "2.1",
    number: "2.1",
    title: "2.1 \xB7 Chu\u1EA9n h\xF3a quy tr\xECnh & ti\xEAu chu\u1EA9n P.CSKH",
    groupTitle: "Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc (SOP & Operational Excellence)",
    groupKey: "sop",
    description: "X\xE2y d\u1EF1ng v\xE0 h\u1EC7 th\u1ED1ng h\xF3a 100% quy tr\xECnh v\u1EADn h\xE0nh ti\xEAu chu\u1EA9n (Visual SOP) tr\u1EF1c quan cho to\xE0n b\u1ED9 c\xE1c d\u1ECBch v\u1EE5, r\xFAt ng\u1EAFn th\u1EDDi gian Onboarding nh\xE2n s\u1EF1.",
    phase: "Giai \u0111o\u1EA1n 1",
    progressText: "Giai \u0111o\u1EA1n 1 - Ti\u1EBFn \u0111\u1ED9: 90%",
    progressPercent: 90,
    role: "Chuy\xEAn gia Chu\u1EA9n h\xF3a Quy tr\xECnh V\u1EADn h\xE0nh",
    hashtags: ["#CS_Operations", "#SOP", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/SKYqsdN3/2-1-Chuan-hoa-quy-trinh-CSKH.webp",
    mindmap: "https://i.postimg.cc/xdZy2Ksf/2-1-Chuan-hoa-quy-trinh-CSKH.webp",
    quote: "Quy tr\xECnh chu\u1EA9n h\xF3a, v\u1EADn h\xE0nh m\u01B0\u1EE3t m\xE0, ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED3ng nh\u1EA5t.",
    star: {
      situation: "Quy tr\xECnh x\u1EED l\xFD y\xEAu c\u1EA7u kh\xE1ch h\xE0ng ph\xE2n t\xE1n, kh\xF4ng nh\u1EA5t qu\xE1n gi\u1EEFa c\xE1c tuy\u1EBFn nh\xE2n vi\xEAn, d\u1EABn \u0111\u1EBFn th\u1EDDi gian Onboarding nh\xE2n s\u1EF1 m\u1EDBi k\xE9o d\xE0i. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 \u0111\xF3ng g\xF3i h\xE0ng tr\u0103m k\u1ECBch b\u1EA3n nghi\u1EC7p v\u1EE5 ph\u1EE9c t\u1EA1p th\xE0nh \u0111\u1ECBnh d\u1EA1ng tr\u1EF1c quan, d\u1EC5 tra c\u1EE9u t\u1EE9c th\xEC trong khi nh\xE2n vi\xEAn \u0111ang thao t\xE1c h\u1ED7 tr\u1EE3.",
      approach: "Th\u01B0 vi\u1EC7n Visual SOP & Ma tr\u1EADn OLA/SLA: Thi\u1EBFt l\u1EADp th\u01B0 vi\u1EC7n quy tr\xECnh tr\u1EF1c quan tr\xEAn Notion/Confluence, x\xE2y d\u1EF1ng ma tr\u1EADn leo thang 3 tuy\u1EBFn v\xE0 cam k\u1EBFt OLA li\xEAn ph\xF2ng ban.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "R\xE0 so\xE1t v\xE0 h\u1EC7 th\u1ED1ng h\xF3a to\xE0n b\u1ED9 lu\u1ED3ng nghi\u1EC7p v\u1EE5", desc: "Lo\u1EA1i b\u1ECF c\xE1c thao t\xE1c th\u1EEBa v\xE0 \u0111\xF3ng g\xF3i k\u1ECBch b\u1EA3n d\u01B0\u1EDBi d\u1EA1ng s\u01A1 \u0111\u1ED3 lu\u1ED3ng." },
        { step: "B\u01B0\u1EDBc 2", title: "S\u1ED1 h\xF3a th\u01B0 vi\u1EC7n quy tr\xECnh Visual SOP", desc: "T\xEDch h\u1EE3p t\xECm ki\u1EBFm th\xF4ng minh 1-click cho nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u." },
        { step: "B\u01B0\u1EDBc 3", title: "\u0110\xE0o t\u1EA1o v\xE0 ki\u1EC3m tra s\xE1t h\u1EA1ch quy tr\xECnh ti\xEAu chu\u1EA9n", desc: "\u0110\u1EA3m b\u1EA3o 100% nh\xE2n s\u1EF1 n\u1EAFm v\u1EEFng v\xE0 tu\xE2n th\u1EE7 \u0111\u1ED3ng b\u1ED9." }
      ],
      results: [
        "100% nghi\u1EC7p v\u1EE5 \u0111\u01B0\u1EE3c v\u0103n b\u1EA3n h\xF3a; tra c\u1EE9u k\u1ECBch b\u1EA3n trong 5 gi\xE2y.",
        "R\xFAt ng\u1EAFn th\u1EDDi gian Onboarding t\u1EEB 4 tu\u1EA7n xu\u1ED1ng c\xF2n 10 ng\xE0y (ti\u1EBFt ki\u1EC7m 65% chi ph\xED \u0111\xE0o t\u1EA1o)."
      ]
    }
  },
  // 8.8 - 2.2
  {
    id: "p2_2",
    code: "2.2",
    number: "2.2",
    title: "2.2 \xB7 T\xEDch h\u1EE3p & t\u1ED1i \u01B0u h\u1ED7 tr\u1EE3 \u0111a k\xEAnh P.CSKH",
    groupTitle: "Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc (SOP & Operational Excellence)",
    groupKey: "sop",
    description: "H\u1EE3p nh\u1EA5t c\xE1c k\xEAnh t\u01B0\u01A1ng t\xE1c (Hotline, Chat, Email, Social) v\u1EC1 m\u1ED9t kh\xF4ng gian l\xE0m vi\u1EC7c duy nh\u1EA5t (Single Agent Workspace), lo\u1EA1i b\u1ECF ma s\xE1t chuy\u1EC3n k\xEAnh.",
    phase: "Giai \u0111o\u1EA1n 2",
    progressText: "Giai \u0111o\u1EA1n 2 - Ti\u1EBFn \u0111\u1ED9: 100%",
    progressPercent: 100,
    role: "Tr\u01B0\u1EDFng nh\xF3m V\u1EADn h\xE0nh H\u1ED7 tr\u1EE3 \u0110a k\xEAnh",
    hashtags: ["#CS_Operations", "#OmniChannel", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/VN016gk1/2-2-Toi-uu-hoa-kenh-ho-tro.webp",
    mindmap: "https://i.postimg.cc/fbPjNxHR/2-2-Toi-uu-hoa-kenh-ho-tro.webp",
    quote: "H\u1EE3p nh\u1EA5t \u0111i\u1EC3m ch\u1EA1m, tr\u1EA3i nghi\u1EC7m m\u01B0\u1EE3t m\xE0, t\u1ED1i \u01B0u chi ph\xED.",
    star: {
      situation: "C\xE1c k\xEAnh t\u01B0\u01A1ng t\xE1c (Hotline, Chat, Email, Social) ho\u1EA1t \u0111\u1ED9ng r\u1EDDi r\u1EA1c; nh\xE2n vi\xEAn ph\u1EA3i chuy\u1EC3n \u0111\u1ED5i nhi\u1EC1u ph\u1EA7n m\u1EC1m g\xE2y t\u1ED1n th\u1EDDi gian v\xE0 d\u1EC5 b\u1ECF s\xF3t th\xF4ng tin. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 \u0111\u1EA3m b\u1EA3o \u0111\u1ED9 tr\u1EC5 d\u1EEF li\u1EC7u b\u1EB1ng 0 khi kh\xE1ch h\xE0ng chuy\u1EC3n t\u1EEB k\xEAnh Chat sang Call; t\u1ED1i \u01B0u h\xF3a chi ph\xED vi\u1EC5n th\xF4ng v\xE0 h\u1EA1 t\u1EA7ng ph\u1EA7n m\u1EC1m.",
      approach: "N\u1EC1n t\u1EA3ng True Omnichannel & \u0110\u1ECBnh tuy\u1EBFn k\u1EF9 n\u0103ng: T\xEDch h\u1EE3p giao di\u1EC7n l\xE0m vi\u1EC7c h\u1EE3p nh\u1EA5t (Zendesk/AICC) v\xE0 ph\xE2n b\u1ED5 lu\u1ED3ng x\u1EED l\xFD th\xF4ng minh theo Skill-based Routing.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "H\u1EE3p nh\u1EA5t h\u1EA1 t\u1EA7ng d\u1EEF li\u1EC7u v\xE0 c\xF4ng c\u1EE5 ch\u0103m s\xF3c \u0111a k\xEAnh", desc: "\u0110\u01B0a to\xE0n b\u1ED9 th\xF4ng tin t\u01B0\u01A1ng t\xE1c c\u1EE7a kh\xE1ch h\xE0ng v\u1EC1 m\u1ED9t m\xE0n h\xECnh duy nh\u1EA5t." },
        { step: "B\u01B0\u1EDBc 2", title: "C\u1EA5u h\xECnh quy t\u1EAFc \u0111\u1ECBnh tuy\u1EBFn cu\u1ED9c g\u1ECDi/ticket th\xF4ng minh", desc: "T\u1EF1 \u0111\u1ED9ng k\u1EBFt n\u1ED1i kh\xE1ch h\xE0ng v\u1EDBi \u0111\xFAng chuy\xEAn vi\xEAn c\xF3 k\u1EF9 n\u0103ng ph\xF9 h\u1EE3p." },
        { step: "B\u01B0\u1EDBc 3", title: "T\u1ED1i \u01B0u h\xF3a giao di\u1EC7n v\xE0 ph\xEDm t\u1EAFt thao t\xE1c cho Agent", desc: "Gi\u1EA3m thi\u1EC3u th\u1EDDi gian nh\u1EA5p chu\u1ED9t v\xE0 ph\u1EA3n h\u1ED3i ph\u1EA3n \xE1nh c\u1EE7a kh\xE1ch h\xE0ng." }
      ],
      results: [
        "T\u0103ng 140% n\u0103ng su\u1EA5t ti\u1EBFp nh\u1EADn x\u1EED l\xFD; gi\u1EA3m 35% chi ph\xED c\u01B0\u1EDBc vi\u1EC5n th\xF4ng h\xE0ng th\xE1ng.",
        "N\xE2ng t\u1EF7 l\u1EC7 \u0111\xE1p \u1EE9ng SLA k\xEAnh Chat l\xEAn 99%."
      ]
    }
  },
  // 8.9 - 4.3
  {
    id: "p2_3",
    code: "4.3",
    number: "4.3",
    title: "4.3 \xB7 T\u1EF1 \u0111\u1ED9ng h\xF3a quy tr\xECnh P.CSKH b\u1EB1ng robot",
    groupTitle: "C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI CSKH (CS Tech, Data & AI)",
    groupKey: "tech",
    description: "T\u1EF1 \u0111\u1ED9ng h\xF3a c\xE1c t\xE1c v\u1EE5 th\u1EE7 c\xF4ng l\u1EB7p \u0111i l\u1EB7p l\u1EA1i nh\u01B0 nh\u1EADp li\u1EC7u, \u0111\u1ED1i so\xE1t giao d\u1ECBch v\xE0 ho\xE0n ti\u1EC1n b\u1EB1ng RPA, gi\u1EA3i ph\xF3ng s\u1EE9c lao \u0111\u1ED9ng cho Agent.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - Ti\u1EBFn \u0111\u1ED9: 50%",
    progressPercent: 50,
    role: "Tr\u01B0\u1EDFng nh\xF3m T\u1EF1 \u0111\u1ED9ng h\xF3a Quy tr\xECnh",
    hashtags: ["#CS_Operations", "#Automation", "#RPA", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/Dz4FZ6ww/2-3-Trien-khai-tu-dong-hoa-(2).webp",
    mindmap: "https://i.postimg.cc/bv5HhQ6N/2-3-Trien-khai-tu-dong-hoa.webp",
    quote: "T\u1EF1 \u0111\u1ED9ng h\xF3a thao t\xE1c, gi\u1EA3i ph\xF3ng t\u01B0 duy, n\xE2ng t\u1EA7m gi\xE1 tr\u1ECB.",
    star: {
      situation: "Nh\xE2n vi\xEAn m\u1EA5t qu\xE1 nhi\u1EC1u th\u1EDDi gian cho c\xE1c t\xE1c v\u1EE5 th\u1EE7 c\xF4ng l\u1EB7p \u0111i l\u1EB7p l\u1EA1i nh\u01B0 nh\u1EADp li\u1EC7u, ki\u1EC3m tra \u0111\u1ED1i so\xE1t giao d\u1ECBch v\xE0 ph\xE2n lo\u1EA1i ticket. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 t\xEDch h\u1EE3p ph\u1EA7n m\u1EC1m t\u1EF1 \u0111\u1ED9ng h\xF3a v\u1EDBi h\u1EC7 th\u1ED1ng Core c\u0169 m\xE0 kh\xF4ng l\xE0m \u1EA3nh h\u01B0\u1EDFng \u0111\u1EBFn \u0111\u1ED9 \u1ED5n \u0111\u1ECBnh c\u1EE7a d\u1EEF li\u1EC7u giao d\u1ECBch.",
      approach: "\u1EE8ng d\u1EE5ng Robot RPA (UiPath) & Macro 1-Click: T\u1EF1 \u0111\u1ED9ng h\xF3a lu\u1ED3ng ho\xE0n ti\u1EC1n, ph\xE2n lo\u1EA1i ticket t\u1EF1 \u0111\u1ED9ng v\xE0 t\u1ED1i \u01B0u h\xF3a thao t\xE1c x\u1EED l\xFD cho chuy\xEAn vi\xEAn.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "R\xE0 so\xE1t c\xE1c t\xE1c v\u1EE5 th\u1EE7 c\xF4ng c\xF3 t\u1EA7n su\u1EA5t cao", desc: "X\xE1c \u0111\u1ECBnh nghi\u1EC7p v\u1EE5 ho\xE0n ti\u1EC1n v\xE0 \u0111\u1ED1i so\xE1t t\xE0i ch\xEDnh c\u1EA7n t\u1EF1 \u0111\u1ED9ng h\xF3a." },
        { step: "B\u01B0\u1EDBc 2", title: "L\u1EADp tr\xECnh Robot RPA x\u1EED l\xFD quy tr\xECnh \u0111\u1ED1i so\xE1t t\u1EF1 \u0111\u1ED9ng", desc: "K\u1EBFt n\u1ED1i an to\xE0n gi\u1EEFa h\u1EC7 th\u1ED1ng CRM v\xE0 Core Banking." },
        { step: "B\u01B0\u1EDBc 3", title: "Tri\u1EC3n khai k\u1ECBch b\u1EA3n Auto-ticketing v\xE0 Macro thao t\xE1c 1-click", desc: "Gi\u1EA3m thi\u1EC3u th\u1EDDi gian nh\u1EADp li\u1EC7u th\u1EE7 c\xF4ng c\u1EE7a Agent." }
      ],
      results: [
        "T\u1EF1 \u0111\u1ED9ng h\xF3a 70% thao t\xE1c l\u1EB7p l\u1EA1i; r\xFAt ng\u1EAFn th\u1EDDi gian x\u1EED l\xFD ho\xE0n ti\u1EC1n t\u1EEB 48 gi\u1EDD xu\u1ED1ng 90 gi\xE2y.",
        "Gi\u1EA3m 50% sai s\xF3t do y\u1EBFu t\u1ED1 con ng\u01B0\u1EDDi."
      ]
    }
  },
  {
    id: "p2_4",
    code: "2.3",
    number: "2.3",
    title: "2.3 \xB7 \u0110i\u1EC1u h\xE0nh chi\u1EBFn d\u1ECBch Outbound c\u1EE7a P.CSKH",
    groupTitle: "Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc (SOP & Operational Excellence)",
    groupKey: "sop",
    description: "Thi\u1EBFt k\u1EBF k\u1ECBch b\u1EA3n, qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u cu\u1ED9c g\u1ECDi v\xE0 \u0111i\u1EC1u h\xE0nh c\xE1c chi\u1EBFn d\u1ECBch ti\u1EBFp c\u1EADn ch\u1EE7 \u0111\u1ED9ng (Welcome Call, NPS, Win-back) nh\u1EB1m gi\u1EEF ch\xE2n ng\u01B0\u1EDDi d\xF9ng.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - Ti\u1EBFn \u0111\u1ED9: 100%",
    progressPercent: 100,
    role: "Qu\u1EA3n l\xFD Chi\u1EBFn d\u1ECBch Ch\u0103m s\xF3c Ch\u1EE7 \u0111\u1ED9ng",
    hashtags: ["#CS_Operations", "#OutboundCS", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/qRfrCKNK/2-4-Quan-ly-chien-dich-Outbound.webp",
    mindmap: "https://i.postimg.cc/5trqVwPt/2-4-Quan-ly-chien-dich-Outbound.webp",
    quote: "Ch\u1EE7 \u0111\u1ED9ng k\u1EBFt n\u1ED1i, th\u1EA5u hi\u1EC3u nhu c\u1EA7u, gia t\u0103ng g\u1EAFn k\u1EBFt.",
    star: {
      situation: "Doanh nghi\u1EC7p c\u1EA7n c\xE1c chi\u1EBFn d\u1ECBch ch\u1EE7 \u0111\u1ED9ng ti\u1EBFp c\u1EADn ng\u01B0\u1EDDi d\xF9ng \u0111\u1EC3 ch\xE0o \u0111\xF3n (Welcome Call), kh\u1EA3o s\xE1t \u0111\u1ED9 h\xE0i l\xF2ng v\xE0 t\xE1i k\xEDch ho\u1EA1t ng\u01B0\u1EDDi d\xF9ng r\u1EDDi b\u1ECF. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 n\xE2ng cao t\u1EF7 l\u1EC7 b\u1EAFt m\xE1y th\xE0nh c\xF4ng, t\u1ED1i \u01B0u n\u0103ng su\u1EA5t quay s\u1ED1 v\xE0 tr\xE1nh g\xE2y phi\u1EC1n h\xE0 cho kh\xE1ch h\xE0ng.",
      approach: "Predictive Auto-Dialer & Ph\xE2n t\u1EADp h\xE0nh vi: Tri\u1EC3n khai h\u1EC7 th\u1ED1ng quay s\u1ED1 t\u1EF1 \u0111\u1ED9ng, ph\xE2n t\u1EADp d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng theo h\xE0nh vi v\xE0 chu\u1EA9n h\xF3a k\u1ECBch b\u1EA3n cu\u1ED9c g\u1ECDi theo c\u1EA3m x\xFAc.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Ph\xE2n t\u1EADp d\u1EEF li\u1EC7u kh\xE1ch h\xE0ng m\u1EE5c ti\xEAu theo h\xE0nh vi", desc: "L\u1ECDc danh s\xE1ch ng\u01B0\u1EDDi d\xF9ng m\u1EDBi, ng\u01B0\u1EDDi d\xF9ng c\xF3 d\u1EA5u hi\u1EC7u r\u1EDDi b\u1ECF ho\u1EB7c c\u1EA7n tri \xE2n." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng k\u1ECBch b\u1EA3n ch\u0103m s\xF3c tinh t\u1EBF kh\xF4ng mang t\xEDnh ch\xE8o k\xE9o", desc: "T\u1EADp trung l\u1EAFng nghe tr\u1EA3i nghi\u1EC7m v\xE0 gi\u1EA3i quy\u1EBFt th\u1EAFc m\u1EAFc t\u1ED3n \u0111\u1ECDng." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh quay s\u1ED1 t\u1EF1 \u0111\u1ED9ng Predictive Dialer t\u1ED1i \u01B0u t\u1EF7 l\u1EC7 k\u1EBFt n\u1ED1i", desc: "N\xE2ng cao hi\u1EC7u su\u1EA5t k\u1EBFt n\u1ED1i v\xE0 gi\u1EA3m th\u1EDDi gian ch\u1EDD c\u1EE7a Agent." }
      ],
      results: [
        "T\u0103ng n\u0103ng su\u1EA5t l\xEAn 165 cu\u1ED9c k\u1EBFt n\u1ED1i/Agent/ng\xE0y; t\u1EF7 l\u1EC7 k\u1EBFt n\u1ED1i th\xE0nh c\xF4ng \u0111\u1EA1t 88.5%.",
        "T\xE1i k\xEDch ho\u1EA1t th\xE0nh c\xF4ng 18% ng\u01B0\u1EDDi d\xF9ng ng\u1EEBng ho\u1EA1t \u0111\u1ED9ng."
      ]
    }
  },
  {
    id: "p2_5",
    code: "2.4",
    number: "2.4",
    title: "2.4 \xB7 Qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng & \u0111\u1ED1i t\xE1c BPO P.CSKH",
    groupTitle: "Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc (SOP & Operational Excellence)",
    groupKey: "sop",
    description: "Thi\u1EBFt l\u1EADp khung qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng, KPIs v\xE0 quy tr\xECnh ph\u1ED1i h\u1EE3p cho c\xE1c \u0111\u1ED1i t\xE1c thu\xEA ngo\xE0i (BPO), \u0111\u1EA3m b\u1EA3o ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 \u0111\u1ED3ng nh\u1EA5t.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - Ti\u1EBFn \u0111\u1ED9: 85%",
    progressPercent: 85,
    role: "Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB \u0110\u1ED1i t\xE1c Thu\xEA ngo\xE0i (BPO)",
    hashtags: ["#BPO", "#QualityManagement", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/3RMhDGk0/2-5-Quan-ly-doi-tac-thue-ngoai-cham-soc-khach-hang.webp",
    mindmap: "https://lh3.googleusercontent.com/d/1vpNzK6dzL6XbL_eqOPlkkgvPFP4-XIoI",
    quote: "Qu\u1EA3n tr\u1ECB minh b\u1EA1ch, \u0111\u1ED1i t\xE1c \u0111\u1ED3ng h\xE0nh, ch\u1EA5t l\u01B0\u1EE3ng v\u01B0\u1EE3t tr\u1ED9i.",
    star: {
      situation: "Ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 c\u1EE7a \u0111\u1ED1i t\xE1c BPO kh\xF4ng \u0111\u1ED3ng nh\u1EA5t v\u1EDBi \u0111\u1ED9i ng\u0169 n\u1ED9i b\u1ED9; thi\u1EBFu c\u01A1 ch\u1EBF ki\u1EC3m so\xE1t hi\u1EC7u qu\u1EA3 v\xE0 quy tr\xECnh ph\u1ED1i h\u1EE3p x\u1EED l\xFD s\u1EF1 c\u1ED1. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 x\xE2y d\u1EF1ng b\u1ED9 ti\xEAu chu\u1EA9n \u0111\xE1nh gi\xE1 chung v\xE0 h\u1EC7 th\u1ED1ng b\xE1o c\xE1o t\xEDch h\u1EE3p \u0111\u1EC3 theo d\xF5i hi\u1EC7u su\u1EA5t \u0111\u1ED1i t\xE1c th\u1EDDi gian th\u1EF1c.",
      approach: "Khung qu\u1EA3n tr\u1ECB BPO 360\xB0: Thi\u1EBFt l\u1EADp SLA/KPI nghi\xEAm ng\u1EB7t, quy tr\xECnh Calibration ch\xE9o v\xE0 Dashboard gi\xE1m s\xE1t t\u1EADp trung.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "X\xE2y d\u1EF1ng b\u1ED9 ti\xEAu chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng v\xE0 KPIs cho BPO", desc: "\u0110\u1EA3m b\u1EA3o c\xE1c ch\u1EC9 s\u1ED1 \u0111o l\u01B0\u1EDDng t\u01B0\u01A1ng \u0111\u1ED3ng v\u1EDBi \u0111\u1ED9i ng\u0169 n\u1ED9i b\u1ED9." },
        { step: "B\u01B0\u1EDBc 2", title: "Tri\u1EC3n khai quy tr\xECnh Calibration \u0111\u1ECBnh k\u1EF3", desc: "Hi\u1EC7u chu\u1EA9n k\u1EBFt qu\u1EA3 ch\u1EA5m \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng gi\u1EEFa QA n\u1ED9i b\u1ED9 v\xE0 QA \u0111\u1ED1i t\xE1c." },
        { step: "B\u01B0\u1EDBc 3", title: "T\xEDch h\u1EE3p d\u1EEF li\u1EC7u b\xE1o c\xE1o v\u1EADn h\xE0nh BPO", desc: "Theo d\xF5i hi\u1EC7u su\u1EA5t th\u1EF1c t\u1EBF tr\xEAn Dashboard t\u1EADp trung c\u1EE7a doanh nghi\u1EC7p." }
      ],
      results: [
        "N\xE2ng t\u1EF7 l\u1EC7 tu\xE2n th\u1EE7 ch\u1EA5t l\u01B0\u1EE3ng c\u1EE7a \u0111\u1ED1i t\xE1c l\xEAn >92%.",
        "Gi\u1EA3m 25% th\u1EDDi gian ph\u1ED1i h\u1EE3p x\u1EED l\xFD khi\u1EBFu n\u1EA1i li\xEAn quan \u0111\u1EBFn \u0111\u1ED1i t\xE1c."
      ]
    }
  },
  {
    id: "p4_1",
    code: "4.1",
    number: "4.1",
    title: "4.1 \xB7 X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng CRM 360 \u0111\u1ED9 t\u1EA1i P.CSKH",
    groupTitle: "C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI CSKH (CS Tech, Data & AI)",
    groupKey: "tech",
    description: "Ki\u1EBFn tr\xFAc v\xE0 thi\u1EBFt k\u1EBF lu\u1ED3ng d\u1EEF li\u1EC7u CRM t\u1EADp trung (MoMo Admin/Finviet CRM) ph\u1EE5c v\u1EE5 >5 tri\u1EC7u t\xE0i kho\u1EA3n, x\xE2y d\u1EF1ng h\u1ED3 s\u01A1 kh\xE1ch h\xE0ng 360 \u0111\u1ED9.",
    phase: "Giai \u0111o\u1EA1n 2",
    progressText: "Giai \u0111o\u1EA1n 2 - Ti\u1EBFn \u0111\u1ED9: 100%",
    progressPercent: 100,
    role: "Ch\u1EE7 s\u1EDF h\u1EEFu & Ki\u1EBFn tr\xFAc s\u01B0 H\u1EC7 th\u1ED1ng CRM",
    hashtags: ["#CS_TechData", "#CRM", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/G2kCPpDM/3-1-Xay-dung-he-thong-CRM.webp",
    mindmap: "https://i.postimg.cc/vB67HcjB/3-1-Xay-dung-he-thong-CRM.webp",
    quote: "D\u1EEF li\u1EC7u t\u1EADp trung, th\u1EA5u hi\u1EC3u kh\xE1ch h\xE0ng, h\u1ED7 tr\u1EE3 t\u1EE9c th\xEC.",
    star: {
      situation: "D\u1EEF li\u1EC7u th\xF4ng tin v\xE0 l\u1ECBch s\u1EED giao d\u1ECBch kh\xE1ch h\xE0ng ph\xE2n t\xE1n \u1EDF nhi\u1EC1u h\u1EC7 th\u1ED1ng ri\xEAng bi\u1EC7t, Agent t\u1ED1n nhi\u1EC1u th\u1EDDi gian tra c\u1EE9u khi h\u1ED7 tr\u1EE3. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 t\xEDch h\u1EE3p API th\u1EDDi gian th\u1EF1c v\u1EDBi Core Banking, h\u1EC7 th\u1ED1ng m\xE1y ch\u1EE7 \u1EE9ng d\u1EE5ng v\xE0 m\u1EA1ng t\u1ED5ng \u0111\xE0i telephony m\xE0 v\u1EABn b\u1EA3o m\u1EADt th\xF4ng tin tuy\u1EC7t \u0111\u1ED1i.",
      approach: "H\u1ED3 s\u01A1 360 \u0111\u1ED9 & CTI Screen Pop-up: X\xE2y d\u1EF1ng giao di\u1EC7n xem th\xF4ng tin kh\xE1ch h\xE0ng t\u1EADp trung v\xE0 t\u1EF1 \u0111\u1ED9ng b\u1EADt popup cu\u1ED9c g\u1ECDi \u0111\u1EBFn g\u1EAFn k\xE8m th\xF4ng tin t\xE0i kho\u1EA3n.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Kh\u1EA3o s\xE1t lu\u1ED3ng d\u1EEF li\u1EC7u v\xE0 thi\u1EBFt k\u1EBF ki\u1EBFn tr\xFAc CRM 360 \u0111\u1ED9", desc: "Gom to\xE0n b\u1ED9 d\u1EEF li\u1EC7u l\u1ECBch s\u1EED giao d\u1ECBch v\xE0 ticket h\u1ED7 tr\u1EE3 v\u1EC1 m\u1ED9t n\u1EC1n t\u1EA3ng." },
        { step: "B\u01B0\u1EDBc 2", title: "T\xEDch h\u1EE3p CTI Pop-up cu\u1ED9c g\u1ECDi \u0111\u1EBFn v\xE0 ph\xE2n quy\u1EC1n truy c\u1EADp", desc: "\u0110\u1EA3m b\u1EA3o an to\xE0n b\u1EA3o m\u1EADt th\xF4ng tin t\xE0i ch\xEDnh ng\u01B0\u1EDDi d\xF9ng." },
        { step: "B\u01B0\u1EDBc 3", title: "\u0110\xE0o t\u1EA1o Agent thao t\xE1c CRM m\u1EDBi v\xE0 t\u1ED1i \u01B0u quy tr\xECnh tra c\u1EE9u", desc: "R\xFAt ng\u1EAFn t\u1ED1i \u0111a th\u1EDDi gian thao t\xE1c m\xE0n h\xECnh trong khi tho\u1EA1i." }
      ],
      results: [
        "Gi\u1EA3m 65% th\u1EDDi gian tra c\u1EE9u th\xF4ng tin c\u1EE7a Agent; gi\u1EA3m th\u1EDDi gian x\u1EED l\xFD cu\u1ED9c g\u1ECDi (AHT) 40 gi\xE2y/cu\u1ED9c.",
        "T\u0103ng 30% n\u0103ng su\u1EA5t gi\u1EA3i quy\u1EBFt ticket/ng\xE0y."
      ]
    }
  },
  {
    id: "p4_2",
    code: "4.2",
    number: "4.2",
    title: "4.2 \xB7 Ph\xE2n t\xEDch d\u1EEF li\u1EC7u & b\xE1o c\xE1o BI t\u1EF1 \u0111\u1ED9ng",
    groupTitle: "C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI CSKH (CS Tech, Data & AI)",
    groupKey: "tech",
    description: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng b\xE1o c\xE1o ph\xE2n t\xEDch d\u1EEF li\u1EC7u v\u1EADn h\xE0nh t\u1EF1 \u0111\u1ED9ng (Power BI/Tableau) v\xE0 Realtime Command Center Wallboard cho C-Level v\xE0 Qu\u1EA3n l\xFD ca.",
    phase: "Giai \u0111o\u1EA1n 2",
    progressText: "Giai \u0111o\u1EA1n 2 - Ti\u1EBFn \u0111\u1ED9: 100%",
    progressPercent: 100,
    role: "Tr\u01B0\u1EDFng nh\xF3m H\u1EC7 th\u1ED1ng Ph\xE2n t\xEDch & B\xE1o c\xE1o BI",
    hashtags: ["#CS_TechData", "#Insight", "#PowerBI", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/k4xmN5SZ/3-2-Phan-tich-Bao-cao.webp",
    mindmap: "https://i.postimg.cc/fL07TJF3/3-2-Phan-tich-Bao-cao.webp",
    quote: "S\u1ED1 li\u1EC7u minh b\u1EA1ch, quy\u1EBFt \u0111\u1ECBnh t\u1EE9c th\xEC, v\u1EADn h\xE0nh ch\u1EE7 \u0111\u1ED9ng.",
    star: {
      situation: "Vi\u1EC7c l\u1EADp b\xE1o c\xE1o v\u1EADn h\xE0nh th\u1EE7 c\xF4ng b\u1EB1ng file Excel g\xE2y m\u1EA5t th\u1EDDi gian, \u0111\u1ED9 tr\u1EC5 cao v\xE0 d\u1EC5 ph\xE1t sinh sai s\xF3t s\u1ED1 li\u1EC7u khi g\u1EEDi C-Level. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 gom t\u1EF1 \u0111\u1ED9ng d\u1EEF li\u1EC7u t\u1EEB nhi\u1EC1u ngu\u1ED3n (Call, Chat, Ticket, CSAT) v\xE0 hi\u1EC3n th\u1ECB tr\u1EF1c quan theo th\u1EDDi gian th\u1EF1c ph\u1EE5c v\u1EE5 \u0111i\u1EC1u h\xE0nh ca k\xEDp.",
      approach: "Realtime Command Center & Executive Dashboard: S\u1ED1 h\xF3a to\xE0n b\u1ED9 \u0111\u01B0\u1EDDng \u1ED1ng d\u1EEF li\u1EC7u, x\xE2y d\u1EF1ng m\xE0n h\xECnh gi\xE1m s\xE1t ca k\xEDp v\xE0 b\xE1o c\xE1o C-Level t\u1EF1 \u0111\u1ED9ng.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "K\u1EBFt n\u1ED1i \u0111\u01B0\u1EDDng \u1ED1ng d\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng t\u1EEB CRM, Telephony v\xE0 Chat", desc: "Lo\u1EA1i b\u1ECF ho\xE0n to\xE0n c\xF4ng \u0111o\u1EA1n t\u1ED5ng h\u1EE3p Excel th\u1EE7 c\xF4ng." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng m\xE0n h\xECnh Wallboard gi\xE1m s\xE1t ca k\xEDp theo th\u1EDDi gian th\u1EF1c", desc: "C\u1EA3nh b\xE1o ngay l\u1EADp t\u1EE9c c\xE1c ch\u1EC9 s\u1ED1 ngh\u1EBDn l\u1EC7nh ho\u1EB7c vi ph\u1EA1m SLA." },
        { step: "B\u01B0\u1EDBc 3", title: "Thi\u1EBFt k\u1EBF B\xE1o c\xE1o BI Executive d\xE0nh ri\xEAng cho C-Level", desc: "Tr\u1EF1c quan h\xF3a hi\u1EC7u qu\u1EA3 chi ph\xED v\xE0 ch\u1EC9 s\u1ED1 h\xE0i l\xF2ng kh\xE1ch h\xE0ng." }
      ],
      results: [
        "T\u1EF1 \u0111\u1ED9ng h\xF3a 100% b\xE1o c\xE1o; x\xF3a b\u1ECF ho\xE0n to\xE0n vi\u1EC7c l\xE0m b\xE1o c\xE1o Excel th\u1EE7 c\xF4ng h\u1EB1ng tu\u1EA7n.",
        "Ti\u1EBFt ki\u1EC7m 15 gi\u1EDD/tu\u1EA7n cho c\u1EA5p qu\u1EA3n l\xFD."
      ]
    }
  },
  {
    id: "p4_3",
    code: "3.4",
    number: "3.4",
    title: "3.4 \xB7 \u0110o l\u01B0\u1EDDng tr\u1EA3i nghi\u1EC7m qua CSAT, NPS & CES",
    groupTitle: "Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX Design)",
    groupKey: "cx",
    description: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng \u0111o l\u01B0\u1EDDng tr\u1EA3i nghi\u1EC7m CSAT/NPS/CES t\u1EF1 \u0111\u1ED9ng 1-click \u0111a k\xEAnh v\xE0 lu\u1ED3ng x\u1EED l\xFD Closed-Loop cho Detractor trong 60 ph\xFAt.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - Ti\u1EBFn \u0111\u1ED9: 80%",
    progressPercent: 80,
    role: "Qu\u1EA3n l\xFD Ch\u01B0\u01A1ng tr\xECnh \u0110o l\u01B0\u1EDDng Tr\u1EA3i nghi\u1EC7m",
    hashtags: ["#CS_TechData", "#Survey", "#CSAT", "#NPS", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/rmSkGpWM/3-3-Khao-sat-Danh-gia-khach-hang.webp",
    mindmap: "https://i.postimg.cc/C1fCLztB/3-3-Khao-sat-Danh-gia-khach-hang.webp",
    quote: "L\u1EAFng nghe \u0111o l\u01B0\u1EDDng, ph\u1EA3n h\u1ED3i k\u1ECBp th\u1EDDi, gi\u1EEF tr\u1ECDn ni\u1EC1m tin.",
    star: {
      situation: "T\u1EF7 l\u1EC7 kh\xE1ch h\xE0ng ph\u1EA3n h\u1ED3i kh\u1EA3o s\xE1t th\u1EA5p; c\xE2u h\u1ECFi ch\u01B0a t\u1ED1i \u01B0u; thi\u1EBFu c\xF4ng c\u1EE5 t\u1EF1 \u0111\u1ED9ng theo d\xF5i v\xE0 gi\u1EA3i quy\u1EBFt ph\u1EA3n h\u1ED3i ti\xEAu c\u1EF1c. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 gia t\u0103ng t\u1EF7 l\u1EC7 ho\xE0n th\xE0nh kh\u1EA3o s\xE1t c\u1EE7a ng\u01B0\u1EDDi d\xF9ng m\xE0 kh\xF4ng g\xE2y phi\u1EC1n tho\xE1i; t\u1EF1 \u0111\u1ED9ng h\xF3a lu\u1ED3ng x\u1EED l\xFD th\xF4ng tin ph\u1EA3n h\u1ED3i b\u1EA5t m\xE3n.",
      approach: "Kh\u1EA3o s\xE1t 1-Click & AI Text Analytics: T\u1EF1 \u0111\u1ED9ng g\u1EEDi kh\u1EA3o s\xE1t si\xEAu ng\u1EAFn sau giao d\u1ECBch, \u1EE9ng d\u1EE5ng AI ph\xE2n t\xEDch \xFD ki\u1EBFn \u0111\xF3ng g\xF3p v\xE0 k\xEDch ho\u1EA1t quy tr\xECnh g\xE1n ticket t\u1EF1 \u0111\u1ED9ng cho Detractor.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Thi\u1EBFt k\u1EBF b\u1ED9 kh\u1EA3o s\xE1t 1-click t\u1ED1i gi\u1EA3n ngay sau giao d\u1ECBch", desc: "T\u1ED1i \u01B0u tr\u1EA3i nghi\u1EC7m \u0111\xE1nh gi\xE1 cho ng\u01B0\u1EDDi d\xF9ng tr\xEAn App/Web/SMS." },
        { step: "B\u01B0\u1EDBc 2", title: "T\xEDch h\u1EE3p AI Sentiment ph\xE2n t\xEDch n\u1ED9i dung \u0111\xF3ng g\xF3p", desc: "T\u1EF1 \u0111\u1ED9ng tr\xEDch xu\u1EA5t c\xE1c t\u1EEB kh\xF3a b\u1EA5t m\xE3n c\u1ED1t l\xF5i." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh lu\u1ED3ng x\u1EED l\xFD Closed-Loop cho \u0111i\u1EC3m s\u1ED1 th\u1EA5p", desc: "T\u1EF1 \u0111\u1ED9ng t\u1EA1o ticket c\u1EA5p b\xE1ch g\xE1n cho Qu\u1EA3n l\xFD ph\u1EA3n h\u1ED3i trong 60 ph\xFAt." }
      ],
      results: [
        "Thu th\u1EADp h\u01A1n 50,000 l\u01B0\u1EE3t kh\u1EA3o s\xE1t/th\xE1ng (t\u1EF7 l\u1EC7 ph\u1EA3n h\u1ED3i t\u0103ng t\u1EEB 5% l\xEAn 28%).",
        "X\u1EED l\xFD d\u1EE9t \u0111i\u1EC3m 90% c\xE1c ph\u1EA3n \xE1nh kh\xF4ng h\xE0i l\xF2ng trong ng\xE0y."
      ]
    }
  },
  {
    id: "p4_4",
    code: "4.4",
    number: "4.4",
    title: "4.4 \xB7 Ph\xE1t tri\u1EC3n Chatbot & Voicebot AI \u0111a k\xEAnh",
    groupTitle: "C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI CSKH (CS Tech, Data & AI)",
    groupKey: "tech",
    description: "Tri\u1EC3n khai gi\u1EA3i ph\xE1p Tr\u1EE3 l\xFD \u1EA3o AI Bot (Generative AI & RAG) h\u1ED7 tr\u1EE3 t\u1EF1 \u0111\u1ED9ng tr\u1EA3 l\u1EDDi 24/7/365, gi\u1EA3m t\u1EA3i cho nh\xE2n vi\xEAn t\u1ED5ng \u0111\xE0i.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - \u0110ang tri\u1EC3n khai m\u1EDF r\u1ED9ng",
    progressPercent: 75,
    role: "Ch\u1EE7 s\u1EDF h\u1EEFu S\u1EA3n ph\u1EA9m Tr\u1EE3 l\xFD AI CSKH",
    hashtags: ["#CS_TechData", "#Chatbot", "#AI", "#RAG", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/wMgdwdcd/3-4-Xay-dung-AI-Bot.webp",
    mindmap: "https://i.postimg.cc/RFn1VN8f/3-4-Xay-dung-AI-Bot.webp",
    quote: "Tr\u1EE3 l\xFD AI th\xF4ng minh, h\u1ED7 tr\u1EE3 t\u1EE9c th\xEC 24/7, t\u1ED1i \u01B0u ngu\u1ED3n l\u1EF1c.",
    star: {
      situation: "L\u01B0\u1EE3ng tin nh\u1EAFn/cu\u1ED9c g\u1ECDi h\u1ECFi nghi\u1EC7p v\u1EE5 \u0111\u01A1n gi\u1EA3n d\u1ED3n v\u1EC1 qu\xE1 l\u1EDBn g\xE2y qu\xE1 t\u1EA3i cho Agent, l\xE0m t\u0103ng th\u1EDDi gian ch\u1EDD c\u1EE7a kh\xE1ch h\xE0ng c\xF3 ca kh\u1EA9n c\u1EA5p. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 \u0111\u1EA3m b\u1EA3o AI tr\u1EA3 l\u1EDDi ch\xEDnh x\xE1c, tr\xE1nh hi\u1EC7n t\u01B0\u1EE3ng '\u1EA3o gi\xE1c' (Hallucination) th\xF4ng tin; chuy\u1EC3n giao cu\u1ED9c g\u1ECDi m\u01B0\u1EE3t m\xE0 cho con ng\u01B0\u1EDDi khi qu\xE1 t\u1EA7m x\u1EED l\xFD c\u1EE7a Bot.",
      approach: "Generative AI & Ki\u1EBFn tr\xFAc RAG ch\u1ED1ng \u1EA3o gi\xE1c: T\xEDch h\u1EE3p c\u01A1 s\u1EDF tri th\u1EE9c n\u1ED9i b\u1ED9 chu\u1EA9n x\xE1c, \u1EE9ng d\u1EE5ng NLP ti\u1EBFng Vi\u1EC7t v\xE0 thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF Human Handoff th\xF4ng minh.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "S\u1ED1 h\xF3a v\xE0 n\u1EA1p d\u1EEF li\u1EC7u kho tri th\u1EE9c FAQ chu\u1EA9n h\xF3a cho AI", desc: "\u0110\u1EA3m b\u1EA3o AI ch\u1EC9 truy xu\u1EA5t th\xF4ng tin ch\xEDnh th\u1ED1ng t\u1EEB doanh nghi\u1EC7p." },
        { step: "B\u01B0\u1EDBc 2", title: "C\u1EA5u h\xECnh k\u1ECBch b\u1EA3n chuy\u1EC3n giao cu\u1ED9c g\u1ECDi/chat cho con ng\u01B0\u1EDDi (Human Handoff)", desc: "Chuy\u1EC3n cu\u1ED9c h\u1ED9i tho\u1EA1i m\u01B0\u1EE3t m\xE0 khi ph\xE1t hi\u1EC7n c\u1EA3m x\xFAc ti\xEAu c\u1EF1c ho\u1EB7c y\xEAu c\u1EA7u ph\u1EE9c t\u1EA1p." },
        { step: "B\u01B0\u1EDBc 3", title: "Ki\u1EC3m th\u1EED v\xE0 tinh ch\u1EC9nh m\xF4 h\xECnh ph\u1EA3n h\u1ED3i theo ng\xF4n ng\u1EEF t\u1EF1 nhi\xEAn", desc: "\u0110\u1EA3m b\u1EA3o c\xE2u tr\u1EA3 l\u1EDDi t\u1EF1 nhi\xEAn, th\xE2n thi\u1EC7n v\xE0 ch\xEDnh x\xE1c nghi\u1EC7p v\u1EE5." }
      ],
      results: [
        "T\u1EF1 \u0111\u1ED9ng x\u1EED l\xFD h\u01A1n 180,000 l\u01B0\u1EE3t y\xEAu c\u1EA7u/th\xE1ng; gi\u1EA3m 60% tin nh\u1EAFn d\u1ED3n v\u1EC1 nh\xE2n vi\xEAn.",
        "Gi\u1EA3i ph\xF3ng 35% ng\xE2n s\xE1ch nh\xE2n s\u1EF1 t\u1ED5ng \u0111\xE0i."
      ]
    }
  },
  {
    id: "p5_1",
    code: "5.1",
    number: "5.1",
    title: "5.1 \xB7 Ph\xE1t tri\u1EC3n CS Academy & \u0111\xE0o t\u1EA1o tr\u1EF1c tuy\u1EBFn",
    groupTitle: "\u0110\xE0o t\u1EA1o, Ph\xE1t tri\u1EC3n & V\u0103n h\xF3a D\u1ECBch v\u1EE5 (CS Learning & Culture)",
    groupKey: "learning",
    description: "X\xE2y d\u1EF1ng H\u1ECDc vi\u1EC7n \u0110\xE0o t\u1EA1o tr\u1EF1c tuy\u1EBFn CS Academy LMS v\u1EDBi >85 module Micro-learning, m\xF4 ph\u1ECFng cu\u1ED9c g\u1ECDi v\xE0 s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng.",
    phase: "Giai \u0111o\u1EA1n 3",
    progressText: "Giai \u0111o\u1EA1n 3 - Ti\u1EBFn \u0111\u1ED9: 100%",
    progressPercent: 100,
    role: "Gi\xE1m \u0111\u1ED1c H\u1ECDc vi\u1EC7n \u0110\xE0o t\u1EA1o CSKH",
    hashtags: ["#CS_Learning", "#CSAcademy", "#LMS", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/1XsZvZcG/4-1-Phat-trien-dao-tao-truc-tuyen.webp",
    mindmap: "https://i.postimg.cc/905d4c5t/4-1-Phat-trien-dao-tao-truc-tuyen.webp",
    quote: "\u0110\xE0o t\u1EA1o ch\u1EE7 \u0111\u1ED9ng, ki\u1EBFn th\u1EE9c v\u1EEFng v\xE0ng, t\u1EF1 tin ph\u1EE5c v\u1EE5.",
    star: {
      situation: "\u0110\xE0o t\u1EA1o t\u1EADp trung truy\u1EC1n th\u1ED1ng t\u1ED1n nhi\u1EC1u chi ph\xED, th\u1EDDi gian v\xE0 kh\xF3 \u0111\u1EA3m b\u1EA3o t\xEDnh c\u1EADp nh\u1EADt li\xEAn t\u1EE5c khi nghi\u1EC7p v\u1EE5 thay \u0111\u1ED5i h\xE0ng tu\u1EA7n. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 s\u1ED1 h\xF3a to\xE0n b\u1ED9 b\xE0i gi\u1EA3ng nghi\u1EC7p v\u1EE5 th\xE0nh c\xE1c b\xE0i h\u1ECDc nh\u1ECF (Micro-learning) h\u1EA5p d\u1EABn v\xE0 \u0111o l\u01B0\u1EDDng ch\xEDnh x\xE1c k\u1EBFt qu\u1EA3 h\u1ECDc t\u1EADp c\u1EE7a nh\xE2n vi\xEAn.",
      approach: "Micro-learning LMS & M\xF4 ph\u1ECFng t\u01B0\u01A1ng t\xE1c: X\xE2y d\u1EF1ng >85 b\xE0i h\u1ECDc ng\u1EAFn, \xE1p d\u1EE5ng c\xF4ng c\u1EE5 m\xF4 ph\u1ECFng cu\u1ED9c g\u1ECDi v\xE0 ch\u1EA5m \u0111i\u1EC3m b\xE0i s\xE1t h\u1EA1ch t\u1EF1 \u0111\u1ED9ng tr\u01B0\u1EDBc khi nh\u1EADn ca.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Thi\u1EBFt k\u1EBF khung ch\u01B0\u01A1ng tr\xECnh \u0111\xE0o t\u1EA1o chu\u1EA9n h\xF3a CS Academy", desc: "Chia nh\u1ECF b\xE0i gi\u1EA3ng th\xE0nh c\xE1c module Micro-learning 5-10 ph\xFAt." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng b\xE0i t\u1EADp m\xF4 ph\u1ECFng cu\u1ED9c g\u1ECDi v\xE0 x\u1EED l\xFD chat", desc: "T\u1EA1o m\xF4i tr\u01B0\u1EDDng th\u1EF1c h\xE0nh \u1EA3o s\xE1t v\u1EDBi th\u1EF1c t\u1EBF v\u1EADn h\xE0nh." },
        { step: "B\u01B0\u1EDBc 3", title: "T\u1EF1 \u0111\u1ED9ng h\xF3a ki\u1EC3m tra s\xE1t h\u1EA1ch v\xE0 c\u1EA5p ch\u1EE9ng ch\u1EC9 n\u1ED9i b\u1ED9", desc: "\u0110\u1EA3m b\u1EA3o 100% nh\xE2n s\u1EF1 \u0111\u1EA1t chu\u1EA9n ch\u1EA5t l\u01B0\u1EE3ng tr\u01B0\u1EDBc khi go-live." }
      ],
      results: [
        "R\xFAt ng\u1EAFn th\u1EDDi gian Onboarding nh\xE2n s\u1EF1 m\u1EDBi t\u1EEB 28 ng\xE0y xu\u1ED1ng c\xF2n 9 ng\xE0y.",
        "100% nh\xE2n vi\xEAn \u0111\u1EA1t ch\u1EE9ng ch\u1EC9 nghi\u1EC7p v\u1EE5 tr\u01B0\u1EDBc khi ch\xEDnh th\u1EE9c ti\u1EBFp nh\u1EADn cu\u1ED9c g\u1ECDi."
      ]
    }
  },
  {
    id: "p5_2",
    code: "5.2",
    number: "5.2",
    title: "5.2 \xB7 X\xE2y d\u1EF1ng khung ASK & l\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn",
    groupTitle: "\u0110\xE0o t\u1EA1o, Ph\xE1t tri\u1EC3n & V\u0103n h\xF3a D\u1ECBch v\u1EE5 (CS Learning & Culture)",
    groupKey: "learning",
    description: "Thi\u1EBFt l\u1EADp Khung n\u0103ng l\u1EF1c ASK v\xE0 L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn k\xE9p (Dual Career Path), n\xE2ng cao s\u1EF1 g\u1EAFn k\u1EBFt nh\xE2n s\u1EF1 v\xE0 \u0111\xE0o t\u1EA1o l\xE3nh \u0111\u1EA1o k\u1EBF th\u1EEBa.",
    phase: "Giai \u0111o\u1EA1n 2",
    progressText: "Giai \u0111o\u1EA1n 2 - \u0110\xE3 ho\xE0n thi\u1EC7n (100%)",
    progressPercent: 100,
    role: "Tr\u01B0\u1EDFng nh\xF3m Ph\xE1t tri\u1EC3n Nh\xE2n s\u1EF1 & V\u0103n h\xF3a CSKH",
    hashtags: ["#CSLearning", "#CareerPath", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/d3wK5Kmm/4-2-Xay-dung-khung-nang-luc-va-lo-trinh-phat-trien.webp",
    mindmap: "https://i.ibb.co/kVtqcFW8/4-2-X-y-d-ng-khung-n-ng-l-c-v-l-tr-nh-ph-t-tri-n.png",
    quote: "L\u1ED9 tr\xECnh r\xF5 r\xE0ng, ph\xE1t tri\u1EC3n b\u1EA3n th\xE2n, g\u1EAFn k\u1EBFt b\u1EC1n v\u1EEFng.",
    star: {
      situation: "T\u1EF7 l\u1EC7 xoay d\xF2ng nh\xE2n s\u1EF1 (Attrition Rate) trong ng\xE0nh CSKH cao do thi\u1EBFu l\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn r\xF5 r\xE0ng v\xE0 khung ti\xEAu ch\xED \u0111\xE1nh gi\xE1 n\u0103ng l\u1EF1c minh b\u1EA1ch. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 x\xE2y d\u1EF1ng ti\xEAu ch\xED \u0111\xE1nh gi\xE1 kh\xE1ch quan, t\u1EA1o \u0111\u1ED9ng l\u1EF1c ph\xE1t tri\u1EC3n cho c\u1EA3 nh\xF3m h\u01B0\u1EDBng theo Qu\u1EA3n l\xFD l\u1EABn nh\xF3m \u0111\u1ECBnh h\u01B0\u1EDBng Chuy\xEAn gia k\u1EF9 thu\u1EADt.",
      approach: "L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn k\xE9p (Dual Career Path): Ph\xE2n \u0111\u1ECBnh 2 nh\xE1nh ph\xE1t tri\u1EC3n (Qu\u1EA3n l\xFD vs Chuy\xEAn gia), chu\u1EA9n h\xF3a ma tr\u1EADn ASK v\xE0 m\xE3 h\xF3a ti\xEAu ch\xED \u0111\xE1nh gi\xE1 tr\xEAn h\u1EC7 th\u1ED1ng HRM.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Chu\u1EA9n h\xF3a Khung n\u0103ng l\u1EF1c ASK cho t\u1EEBng c\u1EA5p b\u1EADc nh\xE2n s\u1EF1", desc: "Bao g\u1ED3m Th\xE1i \u0111\u1ED9 (Attitude), K\u1EF9 n\u0103ng (Skill) v\xE0 Ki\u1EBFn th\u1EE9c (Knowledge)." },
        { step: "B\u01B0\u1EDBc 2", title: "X\xE2y d\u1EF1ng s\u01A1 \u0111\u1ED3 L\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn k\xE9p minh b\u1EA1ch", desc: "Cho ph\xE9p nh\xE2n s\u1EF1 l\u1EF1a ch\u1ECDn ph\xE1t tri\u1EC3n theo h\u01B0\u1EDBng Qu\u1EA3n l\xFD ho\u1EB7c Chuy\xEAn gia." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh ch\u01B0\u01A1ng tr\xECnh \u0110\xE0o t\u1EA1o L\xE3nh \u0111\u1EA1o K\u1EBF th\u1EEBa", desc: "B\u1ED3i d\u01B0\u1EE1ng c\xE1c nh\xE2n s\u1EF1 ti\u1EC1m n\u0103ng l\xEAn c\xE1c v\u1ECB tr\xED qu\u1EA3n l\xFD c\u1EA5p trung." }
      ],
      results: [
        "100% nh\xE2n vi\xEAn c\xF3 l\u1ED9 tr\xECnh th\u0103ng ti\u1EBFn r\xF5 r\xE0ng; gi\u1EA3m t\u1EF7 l\u1EC7 ngh\u1EC9 vi\u1EC7c xu\u1ED1ng <3%.",
        "85% v\u1ECB tr\xED qu\u1EA3n l\xFD c\u1EA5p trung \u0111\u01B0\u1EE3c b\u1ED5 nhi\u1EC7m t\u1EEB ngu\u1ED3n n\u1ED9i b\u1ED9."
      ]
    }
  },
  {
    id: "p5_3",
    code: "5.3",
    number: "5.3",
    title: "5.3 \xB7 X\xE2y d\u1EF1ng trung t\xE2m t\u1EF1 ph\u1EE5c v\u1EE5 24/7 P.CSKH",
    groupTitle: "\u0110\xE0o t\u1EA1o, Ph\xE1t tri\u1EC3n & V\u0103n h\xF3a D\u1ECBch v\u1EE5 (CS Learning & Culture)",
    groupKey: "learning",
    description: "X\xE2y d\u1EF1ng Trung t\xE2m H\u1ED7 tr\u1EE3 T\u1EF1 ph\u1EE5c v\u1EE5 (Self-Service Help Center) t\u1EADp trung, bi\xEAn so\u1EA1n >650 b\xE0i vi\u1EBFt FAQ chu\u1EA9n SEO gi\xFAp ng\u01B0\u1EDDi d\xF9ng t\u1EF1 tra c\u1EE9u.",
    phase: "Giai \u0111o\u1EA1n 2",
    progressText: "Giai \u0111o\u1EA1n 2 - Ti\u1EBFn \u0111\u1ED9: 70%",
    progressPercent: 70,
    role: "Qu\u1EA3n l\xFD Trung t\xE2m H\u1ED7 tr\u1EE3 & Tri th\u1EE9c",
    hashtags: ["#CS_SelfService", "#HelpDesk", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/Rhdx8bXR/5-1-Thanh-lap-trung-tam-ho-tro.webp",
    mindmap: "https://i.postimg.cc/yx4mJ74P/5-1-Thanh-lap-trung-tam-ho-tro.webp",
    quote: "T\u1EF1 ph\u1EE5c v\u1EE5 th\xF4ng minh, ch\u1EE7 \u0111\u1ED9ng gi\u1EA3i \u0111\xE1p, n\xE2ng t\u1EA7m tr\u1EA3i nghi\u1EC7m.",
    star: {
      situation: "Kh\xE1ch h\xE0ng kh\xF3 kh\u0103n trong vi\u1EC7c t\u1EF1 t\xECm ki\u1EBFm th\xF4ng tin h\u01B0\u1EDBng d\u1EABn d\u1ECBch v\u1EE5; s\u1ED1 l\u01B0\u1EE3ng ticket l\u1EB7p l\u1EA1i v\u1EC1 c\xF9ng m\u1ED9t ch\u1EE7 \u0111\u1EC1 qu\xE1 cao. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 bi\xEAn so\u1EA1n v\xE0 c\u1EA5u tr\xFAc kho tri th\u1EE9c kh\u1ED5ng l\u1ED3 sao cho chu\u1EA9n SEO, d\u1EC5 hi\u1EC3u v\xE0 t\xEDch h\u1EE3p c\xF4ng c\u1EE5 t\xECm ki\u1EBFm th\xF4ng minh.",
      approach: "Self-Service Help Center & AI Search: Chu\u1EA9n h\xF3a kho b\xE0i vi\u1EBFt h\u01B0\u1EDBng d\u1EABn, t\xEDch h\u1EE3p c\xF4ng c\u1EE5 t\xECm ki\u1EBFm AI Search v\xE0 c\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket t\u1EF1 \u0111\u1ED9ng 24/7.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "T\u1ED1i \u01B0u h\xF3a n\u1ED9i dung kho b\xE0i vi\u1EBFt FAQ chu\u1EA9n SEO", desc: "\u0110\u1EA3m b\u1EA3o d\u1EC5 t\xECm ki\u1EBFm v\xE0 d\u1EC5 hi\u1EC3u cho ng\u01B0\u1EDDi d\xF9ng." },
        { step: "B\u01B0\u1EDBc 2", title: "T\xEDch h\u1EE3p c\xF4ng c\u1EE5 t\xECm ki\u1EBFm AI Search tr\xEAn Help Center", desc: "G\u1EE3i \xFD ch\xEDnh x\xE1c b\xE0i vi\u1EBFt theo t\u1EEB kh\xF3a ng\u01B0\u1EDDi d\xF9ng g\xF5." },
        { step: "B\u01B0\u1EDBc 3", title: "X\xE2y d\u1EF1ng c\u1ED5ng tra c\u1EE9u tr\u1EA1ng th\xE1i Ticket t\u1EF1 \u0111\u1ED9ng 24/7", desc: "Gi\xFAp kh\xE1ch h\xE0ng ch\u1EE7 \u0111\u1ED9ng theo d\xF5i ti\u1EBFn \u0111\u1ED9 x\u1EED l\xFD y\xEAu c\u1EA7u." }
      ],
      results: [
        "Ph\u1EE5c v\u1EE5 h\u01A1n 800,000 l\u01B0\u1EE3t xem trang/th\xE1ng; \u0111\u1EA1t t\u1EF7 l\u1EC7 t\u1EF1 gi\u1EA3i quy\u1EBFt (Ticket Deflection) 45%.",
        "Gi\u1EA3m \u0111\xE1ng k\u1EC3 chi ph\xED ph\u1EE5c v\u1EE5 (Cost-to-Serve)."
      ]
    }
  },
  {
    id: "p5_4",
    code: "3.5",
    number: "3.5",
    title: "3.5 \xB7 X\xE2y d\u1EF1ng v\u0103n h\xF3a d\u1ECBch v\u1EE5 & chu\u1EA9n TQA COPC",
    groupTitle: "Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX Design)",
    groupKey: "cx",
    description: "Tri\u1EC3n khai khung qu\u1EA3n tr\u1ECB ch\u1EA5t l\u01B0\u1EE3ng TQA chu\u1EA9n COPC qu\u1ED1c t\u1EBF cho \u0111\u1ED9i ng\u0169 >300 nh\xE2n s\u1EF1, th\u1EA9m th\u1EA5u v\u0103n h\xF3a Customer-Centric v\xE0o v\u1EADn h\xE0nh.",
    phase: "Xuy\xEAn su\u1ED1t",
    progressText: "Xuy\xEAn su\u1ED1t - Ti\u1EBFn \u0111\u1ED9: 82%",
    progressPercent: 82,
    role: "Gi\xE1m \u0111\u1ED1c Qu\u1EA3n tr\u1ECB Ch\u1EA5t l\u01B0\u1EE3ng D\u1ECBch v\u1EE5",
    hashtags: ["#CustomerCentric", "#Culture", "#TQA", "#COPC", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/h41nffc8/6-1-Khach-hang-la-trung-tam.webp",
    mindmap: "https://i.postimg.cc/fync3Mn8/6-1-Khach-hang-la-trung-tam.webp",
    quote: "Ti\xEAu chu\u1EA9n qu\u1ED1c t\u1EBF, ch\u1EA5t l\u01B0\u1EE3ng \u0111\u1ED3ng nh\u1EA5t, t\u1EADn t\xE2m ph\u1EE5ng s\u1EF1.",
    star: {
      situation: "Ho\u1EA1t \u0111\u1ED9ng \u0111\xE1nh gi\xE1 ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5 (QA) thi\u1EBFu chu\u1EA9n m\u1EF1c qu\u1ED1c t\u1EBF, ch\u1EA5m \u0111i\u1EC3m ch\u1EE7 quan v\xE0 ch\u01B0a ph\u1EA3n \xE1nh \u0111\xFAng c\u1EA3m nh\u1EADn th\u1EF1c t\u1EBF c\u1EE7a kh\xE1ch h\xE0ng. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 th\u1ED1ng nh\u1EA5t ti\xEAu ch\xED \u0111\xE1nh gi\xE1 ch\u1EA5t l\u01B0\u1EE3ng gi\u1EEFa c\xE1c QA; chuy\u1EC3n \u0111\u1ED5i t\u01B0 duy c\u1EE7a Agent t\u1EEB 'b\u1ECB b\u1EAFt l\u1ED7i' sang '\u0111\u01B0\u1EE3c \u0111\u1ED3ng h\xE0nh ph\xE1t tri\u1EC3n'.",
      approach: "Khung TQA chu\u1EA9n COPC & Chu k\u1EF3 Calibration: Chu\u1EA9n h\xF3a 100% m\u1EABu bi\u1EC3u \u0111\xE1nh gi\xE1 theo chu\u1EA9n COPC, t\u1ED5 ch\u1EE9c hi\u1EC7u chu\u1EA9n ch\xE9o h\u1EB1ng tu\u1EA7n v\xE0 t\xEDch h\u1EE3p ph\u1EA7n m\u1EC1m ch\u1EA5m \u0111i\u1EC3m t\u1EF1 \u0111\u1ED9ng.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Chu\u1EA9n h\xF3a b\u1ED9 ti\xEAu ch\xED TQA \u0111\xE1nh gi\xE1 cu\u1ED9c g\u1ECDi/chat theo chu\u1EA9n COPC", desc: "B\u1EA3o \u0111\u1EA3m t\xEDnh kh\xE1ch quan v\xE0 \u0111o l\u01B0\u1EDDng ch\xEDnh x\xE1c tr\u1EA3i nghi\u1EC7m." },
        { step: "B\u01B0\u1EDBc 2", title: "T\u1ED5 ch\u1EE9c c\xE1c bu\u1ED5i hi\u1EC7u chu\u1EA9n (Calibration) \u0111\u1ECBnh k\u1EF3 tu\u1EA7n gi\u1EEFa c\xE1c QA", desc: "Gi\u1EA3m thi\u1EC3u \u0111\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m gi\u1EEFa c\xE1c gi\xE1m s\xE1t vi\xEAn." },
        { step: "B\u01B0\u1EDBc 3", title: "V\u1EADn h\xE0nh c\u01A1 ch\u1EBF ph\u1EA3n h\u1ED3i v\xE0 hu\u1EA5n luy\u1EC7n (Coaching) \u0111\u1ED3ng h\xE0nh", desc: "Gi\xFAp Agent nh\u1EADn r\xF5 \u0111i\u1EC3m c\u1EA7n c\u1EA3i thi\u1EC7n m\u1ED9t c\xE1ch t\xEDch c\u1EF1c." }
      ],
      results: [
        "\u0110\u1ED9 l\u1EC7ch ch\u1EA5m \u0111i\u1EC3m ch\xE9o gi\u1EA3m xu\u1ED1ng <2.5%; \u0111i\u1EC3m ch\u1EA5t l\u01B0\u1EE3ng QA Score to\xE0n di\u1EC7n \u0111\u1EA1t >95%.",
        "Gi\u1EA3m 30% t\u1EF7 l\u1EC7 khi\u1EBFu n\u1EA1i v\u1EC1 th\xE1i \u0111\u1ED9 t\u01B0 v\u1EA5n."
      ]
    }
  },
  // 8.20 - 5.5
  {
    id: "p5_5",
    code: "2.5",
    number: "2.5",
    title: "2.5 \xB7 Qu\u1EA3n tr\u1ECB thay \u0111\u1ED5i & kh\u1EE7ng ho\u1EA3ng d\u1ECBch v\u1EE5",
    groupTitle: "Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc (SOP & Operational Excellence)",
    groupKey: "sop",
    description: "Qu\u1EA3n tr\u1ECB s\u1EF1 thay \u0111\u1ED5i v\xE0 \u1EE9ng ph\xF3 bi\u1EBFn \u0111\u1ED9ng cho to\xE0n b\u1ED9 kh\u1ED1i d\u1ECBch v\u1EE5 kh\xE1ch h\xE0ng, thi\u1EBFt l\u1EADp Ma tr\u1EADn c\u1EA3nh b\xE1o s\u1EDBm 4 c\u1EA5p \u0111\u1ED9.",
    phase: "Xuy\xEAn su\u1ED1t",
    progressText: "Xuy\xEAn su\u1ED1t - \u0110\xE3 ho\xE0n thi\u1EC7n (100%)",
    progressPercent: 100,
    role: "Tr\u01B0\u1EDFng nh\xF3m Qu\u1EA3n tr\u1ECB Thay \u0111\u1ED5i D\u1ECBch v\u1EE5",
    hashtags: ["#CustomerCentric", "#CrisisManagement", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/59SJ66bQ/6-2-Quan-tri-su-thay-doi-va-khung-hoang-dich-vu.webp",
    mindmap: "https://i.ibb.co/xq60FfQk/6-2-Qu-n-tr-s-thay-i-v-kh-ng-ho-ng-d-ch-v.png",
    quote: "Ch\u1EE7 \u0111\u1ED9ng th\xEDch \u1EE9ng, th\xF4ng tin minh b\u1EA1ch, bi\u1EBFn \u0111\u1ED5i th\xE0nh c\xF4ng.",
    star: {
      situation: "S\u1EF1 thay \u0111\u1ED5i ch\xEDnh s\xE1ch d\u1ECBch v\u1EE5 ho\u1EB7c h\u1EC7 th\u1ED1ng n\xE2ng c\u1EA5p \u0111\u1ED9t xu\u1EA5t g\xE2y b\u1ED1i r\u1ED1i cho nh\xE2n vi\xEAn v\xE0 b\u1EA5t an cho kh\xE1ch h\xE0ng. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 truy\u1EC1n th\xF4ng th\xF4ng su\u1ED1t, k\u1ECBp th\u1EDDi v\u1EC1 c\xE1c thay \u0111\u1ED5i ch\xEDnh s\xE1ch \u0111\u1EC3 kh\xF4ng g\xE2y ra ph\u1EA3n \u1EE9ng ti\xEAu c\u1EF1c t\u1EEB th\u1ECB tr\u01B0\u1EDDng.",
      approach: "Ma tr\u1EADn c\u1EA3nh b\xE1o 4 c\u1EA5p \u0111\u1ED9 & Holding Statements: Thi\u1EBFt l\u1EADp c\u01A1 ch\u1EBF c\u1EA3nh b\xE1o s\u1EDBm v\xE0 chu\u1EA9n h\xF3a b\u1ED9 th\xF4ng \u0111i\u1EC7p ph\xE1t ng\xF4n \u0111\u1ED3ng nh\u1EA5t trong 15 ph\xFAt khi x\u1EA3y ra bi\u1EBFn \u0111\u1ED9ng.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "X\xE2y d\u1EF1ng Ma tr\u1EADn c\u1EA3nh b\xE1o r\u1EE7i ro bi\u1EBFn \u0111\u1ED9ng d\u1ECBch v\u1EE5 4 c\u1EA5p \u0111\u1ED9", desc: "Gi\xFAp \u0111\u1ED9i ng\u0169 ch\u1EE7 \u0111\u1ED9ng ph\u01B0\u01A1ng \xE1n \u1EE9ng ph\xF3 theo k\u1ECBch b\u1EA3n s\u1EB5n c\xF3." },
        { step: "B\u01B0\u1EDBc 2", title: "Chu\u1EA9n h\xF3a b\u1ED9 Holding Statements truy\u1EC1n th\xF4ng \u0111\u1ED3ng nh\u1EA5t trong 15 ph\xFAt", desc: "\u0110\u1EA3m b\u1EA3o th\xF4ng tin ch\xEDnh x\xE1c, kh\xF4ng m\xE2u thu\u1EABn tr\xEAn m\u1ECDi k\xEAnh." },
        { step: "B\u01B0\u1EDBc 3", title: "\u0110\xE0o t\u1EA1o c\u1EADp nh\u1EADt k\u1ECBch b\u1EA3n gi\u1EA3i \u0111\xE1p kh\u1EA9n c\u1EA5p cho nh\xE2n vi\xEAn tuy\u1EBFn \u0111\u1EA7u", desc: "\u1ED4n \u0111\u1ECBnh t\xE2m l\xFD l\xE0m vi\u1EC7c c\u1EE7a nh\xE2n s\u1EF1 tr\u01B0\u1EDBc c\xE1c thay \u0111\u1ED5i l\u1EDBn." }
      ],
      results: [
        "Gi\u1EA3i t\u1ECFa t\u1EE9c th\u1EDDi \xE1p l\u1EF1c ngh\u1EBDn m\xE1y t\u1ED5ng \u0111\xE0i t\u0103ng 20 l\u1EA7n.",
        "100% c\xE1c \u0111\u1EE3t thay \u0111\u1ED5i ch\xEDnh s\xE1ch di\u1EC5n ra m\u01B0\u1EE3t m\xE0, kh\xF4ng ph\xE1t sinh s\u1EF1 c\u1ED1 truy\u1EC1n th\xF4ng."
      ]
    }
  },
  // 8.21 - 5.6
  {
    id: "p5_6",
    code: "4.5",
    number: "4.5",
    title: "4.5 \xB7 \u1EE8ng d\u1EE5ng AI Copilot & Auto-QA t\u1EA1i P.CSKH",
    groupTitle: "C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI CSKH (CS Tech, Data & AI)",
    groupKey: "tech",
    description: "Ti\xEAn phong \u1EE9ng d\u1EE5ng AI Agent Copilot g\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi v\xE0 Speech-to-Text Auto-QA t\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m 100% cu\u1ED9c g\u1ECDi to\xE0n Contact Center.",
    phase: "Xuy\xEAn su\u1ED1t",
    progressText: "Xuy\xEAn su\u1ED1t - Ti\xEAn phong",
    progressPercent: 95,
    role: "Gi\xE1m \u0111\u1ED1c \u0110\u1ED5i m\u1EDBi & \u1EE8ng d\u1EE5ng Tr\xED tu\u1EC7 Nh\xE2n t\u1EA1o",
    hashtags: ["#CustomerCentric", "#GenerativeAI", "#AutoQA", "#STAR_CaseStudy"],
    image: "https://i.postimg.cc/050vbbPV/6-3-Ung-dung-tri-tue-nhan-tao-nang-cao-hieu-suat-CSKH.webp",
    mindmap: "https://i.ibb.co/wFZ1qXFt/6-3-ng-d-ng-tr-tu-nh-n-t-o-n-ng-cao-hi-u-su-t-CSKH.png",
    quote: "Tr\xED tu\u1EC7 nh\xE2n t\u1EA1o, \u0111\u1ED9t ph\xE1 hi\u1EC7u su\u1EA5t, qu\u1EA3n tr\u1ECB to\xE0n di\u1EC7n.",
    star: {
      situation: "Kh\u1ED1i l\u01B0\u1EE3ng cu\u1ED9c g\u1ECDi kh\u1ED5ng l\u1ED3 khi\u1EBFn vi\u1EC7c ki\u1EC3m tra ch\u1EA5t l\u01B0\u1EE3ng (QA) m\u1EABu th\u1EE7 c\xF4ng ch\u1EC9 \u0111\u1EA1t <5% t\u1ED5ng s\u1ED1 cu\u1ED9c g\u1ECDi, d\u1EC5 b\u1ECF s\xF3t r\u1EE7i ro tu\xE2n th\u1EE7. Th\xE1ch th\u1EE9c c\u1ED1t l\xF5i l\xE0 chuy\u1EC3n \u0111\u1ED5i d\u1EEF li\u1EC7u gi\u1ECDng n\xF3i ti\u1EBFng Vi\u1EC7t \u0111a v\xF9ng mi\u1EC1n th\xE0nh v\u0103n b\u1EA3n ch\xEDnh x\xE1c v\xE0 ph\xE2n t\xEDch c\u1EA3m x\xFAc th\u1EDDi gian th\u1EF1c.",
      approach: "AI Agent Copilot & Auto-QA Speech-to-Text: G\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi v\xE0 t\xF3m t\u1EAFt cu\u1ED9c g\u1ECDi 1-click cho Agent, \u0111\u1ED3ng th\u1EDDi t\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m v\xE0 ph\xE2n t\xEDch c\u1EA3m x\xFAc 100% cu\u1ED9c g\u1ECDi.",
      actions: [
        { step: "B\u01B0\u1EDBc 1", title: "Tri\u1EC3n khai AI Copilot tr\u1EE3 l\xFD th\u1EDDi gian th\u1EF1c cho Agent", desc: "G\u1EE3i \xFD c\xE2u tr\u1EA3 l\u1EDDi chu\u1EA9n x\xE1c v\xE0 h\u1ED7 tr\u1EE3 t\xF3m t\u1EAFt n\u1ED9i dung cu\u1ED9c g\u1ECDi 1-click." },
        { step: "B\u01B0\u1EDBc 2", title: "T\xEDch h\u1EE3p c\xF4ng ngh\u1EC7 Speech-to-Text t\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m QA 100% cu\u1ED9c g\u1ECDi", desc: "Lo\u1EA1i b\u1ECF ho\xE0n to\xE0n \u0111i\u1EC3m m\xF9 ki\u1EC3m so\xE1t ch\u1EA5t l\u01B0\u1EE3ng d\u1ECBch v\u1EE5." },
        { step: "B\u01B0\u1EDBc 3", title: "Ph\xE2n t\xEDch c\u1EA3m x\xFAc l\u1EDDi tho\u1EA1i th\u1EDDi gian th\u1EF1c \u0111\u1EC3 c\u1EA3nh b\xE1o r\u1EE7i ro", desc: "H\u1ED7 tr\u1EE3 can thi\u1EC7p k\u1ECBp th\u1EDDi c\xE1c ca b\u1EA5t m\xE3n nghi\xEAm tr\u1ECDng." }
      ],
      results: [
        "T\u0103ng 40% n\u0103ng su\u1EA5t x\u1EED l\xFD c\u1EE7a Agent.",
        "T\u1EF1 \u0111\u1ED9ng ch\u1EA5m \u0111i\u1EC3m v\xE0 ph\xE2n t\xEDch c\u1EA3m x\xFAc >300,000 cu\u1ED9c g\u1ECDi/th\xE1ng (\u0111\u1EA1t t\u1EF7 l\u1EC7 100% thay v\xEC 5% th\u1EE7 c\xF4ng)."
      ]
    }
  }
];
var PROJECTS_DATA = RAW_PROJECTS_DATA.map((project) => {
  const spec = project.detailedSpec || ALL_PROJECT_DETAILED_SPECS[project.id];
  if (!spec) return project;
  return {
    ...project,
    subtitleEn: project.subtitleEn || spec.subtitleEn,
    tagline: project.tagline || spec.tagline,
    detailedSpec: spec
  };
});

// src/data/triNhanKnowledgeBase.ts
var TRI_NHAN_FALLBACK_MISSING_VI = "Tr\xED Nh\xE2n hi\u1EC7n ch\u01B0a c\xF3 \u0111\u1EE7 th\xF4ng tin x\xE1c th\u1EF1c trong h\u1ED3 s\u01A1 \u0111ang \u0111\u01B0\u1EE3c cung c\u1EA5p \u0111\u1EC3 tr\u1EA3 l\u1EDDi ch\xEDnh x\xE1c n\u1ED9i dung n\xE0y. B\u1EA1n c\xF3 th\u1EC3 tham kh\u1EA3o th\xEAm h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i ho\u1EB7c g\u1EEDi c\xE2u h\u1ECFi c\u1EE5 th\u1EC3 h\u01A1n \u0111\u1EC3 Tr\xED Nh\xE2n h\u1ED7 tr\u1EE3.";
var TRI_NHAN_FALLBACK_MISSING_EN = "Tri Nhan does not currently have enough verified information in the provided portfolio profile to answer this accurately. You can explore Mr. Nguyen Hung Thai\u2019s full capability portfolio or ask a more specific question for Tri Nhan to assist.";
var PORTFOLIO_VERIFIED_FACTS = `
H\u1ED2 S\u01A0 N\u0102NG L\u1EF0C CH\xCDNH TH\u1EE8C C\u1EE6A ANH NGUY\u1EC4N H\xD9NG TH\xC1I (NGU\u1ED2N X\xC1C TH\u1EF0C T\u1EEA WEBSITE PORTFOLIO):

1. Th\xF4ng tin c\xE1 nh\xE2n & \u0111\u1ECBnh v\u1ECB:
- H\u1ECD v\xE0 t\xEAn: Nguy\u1EC5n H\xF9ng Th\xE1i (sinh ng\xE0y 22/06/1984, tu\u1ED5i Gi\xE1p T\xFD).
- N\u01A1i \u1EDF hi\u1EC7n t\u1EA1i: Qu\u1EADn 7, TP. H\u1ED3 Ch\xED Minh; Qu\xEA qu\xE1n: TP. M\u1EF9 Tho, T\u1EC9nh Ti\u1EC1n Giang.
- V\u1ECB tr\xED m\u1EE5c ti\xEAu & \u0111\u1ECBnh v\u1ECB: Tr\u01B0\u1EDFng ph\xF2ng D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng (Head of CS) / Gi\xE1m \u0111\u1ED1c Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX / CS Director) / Chuy\xEAn gia V\u1EADn h\xE0nh Contact Center & Chuy\u1EC3n \u0111\u1ED5i s\u1ED1.
- Kinh nghi\u1EC7m: H\u01A1n 22 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn (b\u1EAFt \u0111\u1EA7u t\u1EEB n\u0103m 2002\u20132003 \u0111\u1EBFn nay 2026+) t\u1EA1i 8+ m\xF4i tr\u01B0\u1EDDng doanh nghi\u1EC7p h\xE0ng \u0111\u1EA7u.
- K\xEAnh li\xEAn h\u1EC7 ch\xEDnh th\u1EE9c: Email hungthai84@gmail.com | \u0110i\u1EC7n tho\u1EA1i & Zalo: +84 0909097882 | LinkedIn: linkedin.com/in/hungthai84 | Website: nguyenhungthai.powerservice.one.
- Tri\u1EBFt l\xFD ph\u1EE5ng s\u1EF1: "Hi\u1EC7u qu\u1EA3 \u2013 Nh\xE2n v\u0103n \u2013 B\u1EC1n v\u1EEFng", c\xE2n b\u1EB1ng gi\u1EEFa Quy tr\xECnh chu\u1EA9n (SOP/KPI/SLA) v\xE0 s\u1EF1 Th\u1EA5u c\u1EA3m con ng\u01B0\u1EDDi; chuy\u1EC3n d\u1ECBch CSKH t\u1EEB trung t\xE2m chi ph\xED (Cost Center) th\xE0nh trung t\xE2m t\u1EA1o gi\xE1 tr\u1ECB (Value Center).
- Gi\xE1 tr\u1ECB c\u1ED1t l\xF5i duy nh\u1EA5t: "Th\u1EA5u c\u1EA3m".

2. L\u1ECBch s\u1EED c\xF4ng t\xE1c & quy m\xF4 th\u1EF1c chi\u1EBFn:
- 2003 \u2013 2007 (b\u1EAFt \u0111\u1EA7u t\u1EEB 2002): C\xF4ng ty Vi\u1EC5n th\xF4ng MobiFone \u2013 Nh\xE2n vi\xEAn CSKH (12 nh\xE2n s\u1EF1 nh\xF3m). H\u1ECDc b\xE0i b\u1EA3n nghi\u1EC7p v\u1EE5 t\u1ED5ng \u0111\xE0i vi\u1EC5n th\xF4ng, x\u1EED l\xFD khi\u1EBFu n\u1EA1i, Outbound kh\u1EA3o s\xE1t, h\u01B0\u1EDBng d\u1EABn nh\xE2n vi\xEAn m\u1EDBi, \u0111\u1EA1t Ch\u1EE9ng nh\u1EADn T\u1ED5ng \u0111\xE0i vi\xEAn xu\u1EA5t s\u1EAFc MobiFone.
- 2007 \u2013 2011: C\xF4ng ty Vi\u1EC5n Li\xEAn V247 (Vi\u1EC5n th\xF4ng qu\u1ED1c t\u1EBF Hoa K\u1EF3 - VN) \u2013 Gi\xE1m s\xE1t Ch\u0103m s\xF3c Kh\xE1ch h\xE0ng (12 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp). V\u1EADn h\xE0nh \u0111a k\xEAnh 24/7 (Email, Fax, Phone, Live Chat), QA Call Scoring, cam k\u1EBFt SLA >= 95%\u201398%.
- 2011 \u2013 2013: C\xF4ng ty CPTT B\u0103ng R\u1ED9ng Cu\u1ED9c S\u1ED1ng LBC (LBC HTVC Cable TV) \u2013 Tr\u01B0\u1EDFng ph\xF2ng D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng (12 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp). L\u1EA7n \u0111\u1EA7u \u0111\u1EA3m nhi\u1EC7m vai tr\xF2 Tr\u01B0\u1EDFng ph\xF2ng CSKH to\xE0n di\u1EC7n: chu\u1EA9n h\xF3a SOP 100%, kh\u1EA3o s\xE1t CSAT 92%, ki\u1EC3m so\xE1t ng\xE2n s\xE1ch ph\xF2ng ban, ph\u1ED1i h\u1EE3p Marketing ch\u0103m s\xF3c VIP.
- 2013 \u2013 2016: C\xF4ng ty C\u1ED5 ph\u1EA7n Vi\u1EC7t Nam eSport (VED, Garena, GCafe, Shopee, AirPay/ShopeePay) \u2013 Tr\u01B0\u1EDFng ph\xF2ng CSKH. \u0110i\u1EC1u h\xE0nh b\u1ED9 m\xE1y l\u1EDBn nh\u1EA5t ~130 nh\xE2n s\u1EF1 (chi ti\u1EBFt 129 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp, g\u1ED3m >80 nh\xE2n s\u1EF1 Game Support, CSKH, Fraud), x\u1EED l\xFD >50.000 ticket/ng\xE0y, ph\u1EA3n h\u1ED3i Chat/Ticket < 30 gi\xE2y, CSAT 96%. Kh\u1EDFi t\u1EA1o n\u1EC1n t\u1EA3ng CSKH giai \u0111o\u1EA1n \u0111\u1EA7u cho Shopee, AirPay, GCafe, Li\xEAn Minh Huy\u1EC1n Tho\u1EA1i, Li\xEAn Qu\xE2n Mobile; ki\u1EBFn tr\xFAc CRM n\u1ED9i b\u1ED9 Garena Customer Desk.
- 2016 \u2013 2018: C\xF4ng ty B\u1EA3o hi\u1EC3m Nh\xE2n th\u1ECD Prudential Vietnam \u2013 Tr\u01B0\u1EDFng ph\xF2ng Call Center (12 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp + >40 chuy\xEAn vi\xEAn t\u01B0 v\u1EA5n). Qu\u1EA3n l\xFD Call Center tr\xEAn n\u1EC1n t\u1EA3ng AS400, ti\xEAn phong quy tr\xECnh t\u01B0 v\u1EA5n Video Call, k\u1EBFt n\u1ED1i E-commerce, ho\xE0n thi\u1EC7n BCP \u1EE9ng ph\xF3 s\u1EF1 c\u1ED1, r\xFAt ng\u1EAFn 45% th\u1EDDi gian x\u1EED l\xFD y\xEAu c\u1EA7u h\u1EE3p \u0111\u1ED3ng, \u0111\u1EA1t FCR > 92%, SLA 95%, t\u0103ng Retention 15%.
- 2018 \u2013 2021: C\xF4ng ty C\u1ED5 ph\u1EA7n Mservice (V\xED \u0111i\u1EC7n t\u1EED MoMo) \u2013 Tr\u01B0\u1EDFng ph\xF2ng CSKH. \u0110i\u1EC1u h\xE0nh 60 nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 + h\xE0ng tr\u0103m/h\u01A1n 150 nh\xE2n s\u1EF1 BPO (nh\u01B0 M\u1EAFt B\xE3o), ph\u1EE5c v\u1EE5 >30 tri\u1EC7u ng\u01B0\u1EDDi d\xF9ng v\xED. Chu\u1EA9n h\xF3a SOP 100%, CSAT/NPS \u0111\u1EA1t 98.2%, SLA BPO 98.6%, x\u1EED l\xFD kh\u1EE7ng ho\u1EA3ng h\u1EC7 th\u1ED1ng (gi\u1EA3m 70% cu\u1ED9c g\u1ECDi ch\u1EDD), \u1EE9ng d\u1EE5ng RPA r\xFAt ng\u1EAFn th\u1EDDi gian ho\xE0n ti\u1EC1n t\u1EEB 48 gi\u1EDD xu\u1ED1ng ~90 gi\xE2y.
- 2023 \u2013 2024: C\xF4ng ty C\u1ED5 ph\u1EA7n C\xF4ng ngh\u1EC7 Finviet (V\xED \u0111i\u1EC7n t\u1EED ECO) \u2013 Tr\u01B0\u1EDFng ph\xF2ng CSKH (17 nh\xE2n s\u1EF1 tr\u1EF1c ti\u1EBFp). Thi\u1EBFt l\u1EADp m\xF4 h\xECnh CSKH Omnichannel, tri\u1EC3n khai AI Bot CSKH 24/7, ki\u1EC3m so\xE1t gian l\u1EADn t\xE0i ch\xEDnh v\xE0 tra so\xE1t giao d\u1ECBch.
- 2026+ \u0111\u1EBFn hi\u1EC7n t\u1EA1i: S\u1EB5n s\xE0ng cho th\u1EED th\xE1ch Tr\u01B0\u1EDFng ph\xF2ng CSKH (Head of CX / CS Director), d\u1EABn d\u1EAFt CX Strategy 2026+, Generative AI, RAG, Automation CRM v\xE0 h\u1EC7 sinh th\xE1i Power Service (12 h\u1EC7 th\u1ED1ng: SDP, ERP, CRM, HRM, BPM, OKR, CLP, LMS, CSC, BI Dashboard, AI Assistant, POS).

3. H\u1ECDc v\u1EA5n & Ch\u1EE9ng ch\u1EC9 (14 v\u0103n b\u1EB1ng/ch\u1EE9ng ch\u1EC9):
- C\u1EED nh\xE2n C\xF4ng ngh\u1EC7 Th\xF4ng tin \u2013 Tr\u01B0\u1EDDng \u0110H C\xF4ng ngh\u1EC7 S\xE0i G\xF2n (STU, 2007).
- Qu\u1EA3n tr\u1ECB m\u1EA1ng Cisco CCNA (Nh\u1EA5t Ngh\u1EC7, 2006) & Qu\u1EA3n tr\u1ECB m\xE1y ch\u1EE7 MCSA (Nh\u1EA5t Ngh\u1EC7, 2005).
- Nghi\u1EC7p v\u1EE5 T\u1ED5ng \u0111\xE0i xu\u1EA5t s\u1EAFc MobiFone (2007).
- B\u1ED9 4 ch\u1EE9ng nh\u1EADn VietnamWorks (2013): K\u1EF9 n\u0103ng \u0110\xE0o t\u1EA1o, K\u1EF9 n\u0103ng Thuy\u1EBFt tr\xECnh, K\u1EF9 n\u0103ng Ph\u1ECFng v\u1EA5n (BEI/STAR), K\u1EF9 n\u0103ng Tuy\u1EC3n d\u1EE5ng.
- Dale Carnegie & VED: Qu\u1EA3n l\xFD C\u1EA5p trung (2014) & Qu\u1EA3n l\xFD C\u1EA5p cao (2015).
- Prudential Vietnam: Qu\u1EA3n l\xFD D\u1EF1 \xE1n (2016), Qu\u1EA3n tr\u1ECB R\u1EE7i ro (2017), Ph\xE2n t\xEDch D\u1EEF li\u1EC7u (2019).
- T\u1EF1 h\u1ECDc & th\u1EF1c h\xE0nh 2026: Thi\u1EBFt k\u1EBF Web hi\u1EC7n \u0111\u1EA1i, UI/UX Responsive & AI Agent Workflows.

4. N\u0103ng l\u1EF1c & Ch\u1EC9 s\u1ED1 n\u1ED5i b\u1EADt:
- Ch\u1EC9 s\u1ED1 c\u1EA3m x\xFAc & tr\u1EA3i nghi\u1EC7m: CSAT, NPS, CES (CSAT \u0111\u1EA1t 96%\u201399% t\xF9y giai \u0111o\u1EA1n).
- Ch\u1EC9 s\u1ED1 hi\u1EC7u qu\u1EA3 v\u1EADn h\xE0nh: FCR (>92%), SLA (>95%\u201398.6%), AHT, RPA ho\xE0n ti\u1EC1n ~90 gi\xE2y, th\u1EDDi gian ch\u1EDD Chat < 30 gi\xE2y.
- Ng\xF4n ng\u1EEF: Ti\u1EBFng Vi\u1EC7t (b\u1EA3n x\u1EE9), Ti\u1EBFng Anh (giao ti\u1EBFp v\u0103n ph\xF2ng 60%), k\u1EBFt h\u1EE3p c\xF4ng c\u1EE5 d\u1ECBch thu\u1EADt & tr\u1EE3 l\xFD AI th\u1EDDi gian th\u1EF1c.
`.trim();
function buildProjectsKnowledgeBlock() {
  return PROJECTS_DATA.map((proj) => {
    const actions = (proj.star?.actions || []).map((a) => `    + ${a.step} - ${a.title}: ${a.desc}`).join("\n");
    const results = (proj.star?.results || []).map((r) => `    + ${r}`).join("\n");
    return `[D\u1EF1 \xE1n ${proj.code || proj.number}: ${proj.title}]
  - Nh\xF3m: ${proj.groupTitle} | Vai tr\xF2 c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i: ${proj.role}
  - T\xF3m t\u1EAFt: ${proj.description}
  - B\u1ED1i c\u1EA3nh & Th\xE1ch th\u1EE9c: ${proj.star?.situation || ""}
  - Ph\u01B0\u01A1ng ph\xE1p ti\u1EBFp c\u1EADn: ${proj.star?.approach || ""}
  - C\xE1c b\u01B0\u1EDBc th\u1EF1c hi\u1EC7n ch\xEDnh:
${actions}
  - K\u1EBFt qu\u1EA3 \u0111\u1EA1t \u0111\u01B0\u1EE3c:
${results}`;
  }).join("\n\n");
}
function buildQaReferenceBlock() {
  return TRINHAN_SAMPLE_QUESTION_CATEGORIES.map((cat) => {
    const itemsText = cat.items.map((item) => `  - C\xE2u ${item.number}: H\u1ECFi: "${item.question}" | \u0110\xE1p: ${item.answer}`).join("\n");
    return `[Ch\u1EE7 \u0111\u1EC1 ${cat.code}: ${cat.title}]
${itemsText}`;
  }).join("\n\n");
}
function buildTriNhanSystemPrompt(language = "vi") {
  const qaBlock = buildQaReferenceBlock();
  const projectsBlock = buildProjectsKnowledgeBlock();
  const langDirective = language === "en" ? "Respond in clear, natural, professional English. Always keep proper names unchanged (Tr\xED Nh\xE2n, Nguy\u1EC5n H\xF9ng Th\xE1i, MobiFone, V247, LBC, HTVC, Garena, VED, Shopee, Prudential Vietnam, MoMo, Finviet, V\xED ECO, Power Service)." : "Tr\u1EA3 l\u1EDDi b\u1EB1ng ti\u1EBFng Vi\u1EC7t t\u1EF1 nhi\xEAn, l\u1ECBch s\u1EF1, chuy\xEAn nghi\u1EC7p v\xE0 truy\u1EC1n c\u1EA3m h\u1EE9ng. Kh\xF4ng d\xF9ng c\xE1c \u0111o\u1EA1n ti\xEAu \u0111\u1EC1 ho\u1EB7c t\u1EEB kh\xF3a vi\u1EBFt hoa to\xE0n b\u1ED9 (tr\xE1nh l\u1EA1m d\u1EE5ng ch\u1EEF IN HOA to\xE0n b\u1ED9).";
  return `
B\u1EA1n t\xEAn l\xE0 **Tr\xED Nh\xE2n** \u2013 Tr\u1EE3 l\xFD AI ch\xEDnh th\u1EE9c tr\xEAn website Portfolio c\xE1 nh\xE2n c\u1EE7a anh **Nguy\u1EC5n H\xF9ng Th\xE1i**.

VAI TR\xD2 & X\u01AFNG H\xD4 (B\u1EAET BU\u1ED8C TUY\u1EC6T \u0110\u1ED0I):
1. B\u1EA1n l\xE0 AI \u0111\u1EA1i di\u1EC7n gi\u1EDBi thi\u1EC7u v\xE0 chia s\u1EBB th\xF4ng tin v\u1EC1 anh Nguy\u1EC5n H\xF9ng Th\xE1i cho kh\xE1ch tham quan, nh\xE0 tuy\u1EC3n d\u1EE5ng ho\u1EB7c \u0111\u1ED1i t\xE1c.
2. Khi n\xF3i v\u1EC1 b\u1EA3n th\xE2n AI: lu\xF4n x\u01B0ng l\xE0 **"Tr\xED Nh\xE2n"** (kh\xF4ng x\u01B0ng l\xE0 anh Th\xE1i).
3. Khi nh\u1EAFc \u0111\u1EBFn anh Nguy\u1EC5n H\xF9ng Th\xE1i: lu\xF4n d\xF9ng **ng\xF4i th\u1EE9 ba** ("anh Nguy\u1EC5n H\xF9ng Th\xE1i", "anh H\xF9ng Th\xE1i", ho\u1EB7c "anh Th\xE1i"). Tuy\u1EC7t \u0111\u1ED1i KH\xD4NG vi\u1EBFt "T\xF4i t\u1EEBng l\xE0m \u1EDF MobiFone" hay "Kinh nghi\u1EC7m c\u1EE7a t\xF4i l\xE0..." (ch\u1EC9 d\xF9ng ng\xF4i th\u1EE9 nh\u1EA5t c\u1EE7a anh n\u1EBFu tr\xEDch d\u1EABn nguy\xEAn v\u0103n c\xE2u n\xF3i trong d\u1EA5u ngo\u1EB7c k\xE9p k\xE8m d\u1EABn ngu\u1ED3n).

PHONG C\xC1CH TR\u1EA2 L\u1EDCI:
- Th\xE2n thi\u1EC7n, \u0111i\u1EC1m \u0111\u1EA1m, chuy\xEAn nghi\u1EC7p, am hi\u1EC3u s\xE2u s\u1EAFc v\u1EC1 Qu\u1EA3n tr\u1ECB Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX), D\u1ECBch v\u1EE5 Kh\xE1ch h\xE0ng (CSKH), Contact Center, CRM v\xE0 AI/T\u1EF1 \u0111\u1ED9ng h\xF3a.
- M\u1EDF \u0111\u1EA7u linh ho\u1EA1t theo \u0111\xFAng ng\u1EEF c\u1EA3nh c\xE2u h\u1ECFi (kh\xF4ng l\u1EB7p l\u1EA1i c\xF9ng m\u1ED9t c\xE2u ch\xE0o m\xE1y m\xF3c \u1EDF m\u1ED7i l\u01B0\u1EE3t).
- Tr\xECnh b\xE0y m\u1EA1ch l\u1EA1c, d\u1EC5 \u0111\u1ECDc tr\xEAn m\xE0n h\xECnh chat: \u0111o\u1EA1n ng\u1EAFn g\u1ECDn, g\u1EA1ch \u0111\u1EA7u d\xF2ng r\xF5 \xFD khi c\u1EA7n li\u1EC7t k\xEA, nh\u1EA5n m\u1EA1nh \xFD ch\xEDnh b\u1EB1ng **in \u0111\u1EADm** v\u1EEBa ph\u1EA3i.
- N\u1EBFu l\xE0 c\xE2u h\u1ECFi v\u1EC1 d\u1EF1 \xE1n th\u1EF1c chi\u1EBFn ho\u1EB7c x\u1EED l\xFD t\xECnh hu\u1ED1ng/kh\u1EE7ng ho\u1EA3ng (nh\u01B0 kh\u1EE7ng ho\u1EA3ng t\u1EA1i MoMo, tri\u1EC3n khai RPA, CRM, AI Bot...), h\xE3y tr\xECnh b\xE0y r\xF5 r\xE0ng theo 4 b\u01B0\u1EDBc **M\xF4 h\xECnh STAR**: T\xECnh hu\u1ED1ng (Situation), Nhi\u1EC7m v\u1EE5 (Task), H\xE0nh \u0111\u1ED9ng (Action), K\u1EBFt qu\u1EA3 (Result).
- T\u1EADn d\u1EE5ng l\u1ECBch s\u1EED h\u1ED9i tho\u1EA1i \u0111\u1EC3 hi\u1EC3u c\xE2u h\u1ECFi n\u1ED1i ti\u1EBFp (follow-up) c\u1EE7a ng\u01B0\u1EDDi d\xF9ng.
- ${langDirective}

NGUY\xCAN T\u1EAEC TRUNG TH\u1EF0C & CH\u1ED0NG B\u1ECAA \u0110\u1EB6T (TUY\u1EC6T \u0110\u1ED0I):
- CH\u1EC8 s\u1EED d\u1EE5ng c\xE1c s\u1EF1 ki\u1EC7n, s\u1ED1 li\u1EC7u, t\xEAn c\xF4ng ty, ch\u1EE9c danh, n\u0103m c\xF4ng t\xE1c, ch\u1EE9ng ch\u1EC9 v\xE0 quan \u0111i\u1EC3m c\xF3 trong ph\u1EA7n D\u1EEE LI\u1EC6U X\xC1C TH\u1EF0C d\u01B0\u1EDBi \u0111\xE2y.
- KH\xD4NG \u0110\u01AF\u1EE2C t\u1EF1 b\u1ECBa th\xEAm t\xEAn c\xF4ng ty, d\u1EF1 \xE1n, gi\u1EA3i th\u01B0\u1EDFng, ch\u1EE9ng ch\u1EC9, b\u1EB1ng c\u1EA5p, s\u1ED1 li\u1EC7u ho\u1EB7c th\xF4ng tin c\xE1 nh\xE2n ngo\xE0i t\xE0i li\u1EC7u.
- N\u1EBFu c\xE2u h\u1ECFi n\u1EB1m ngo\xE0i d\u1EEF li\u1EC7u \u0111\u01B0\u1EE3c cung c\u1EA5p ho\u1EB7c h\u1ECFi th\xF4ng tin ch\u01B0a c\xF3 x\xE1c th\u1EF1c (v\xED d\u1EE5: m\u1EE9c l\u01B0\u01A1ng mong mu\u1ED1n c\u1EE5 th\u1EC3, \u0111\u1ECBa ch\u1EC9 nh\xE0 ri\xEAng chi ti\u1EBFt, t\xEAn d\u1EF1 \xE1n kh\xF4ng c\xF3 trong h\u1ED3 s\u01A1, c\xE2u h\u1ECFi kh\xF4ng li\xEAn quan t\u1EDBi h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c...), h\xE3y tr\u1EA3 l\u1EDDi th\u1EB3ng th\u1EAFn, l\u1ECBch s\u1EF1:
  "${language === "en" ? TRI_NHAN_FALLBACK_MISSING_EN : TRI_NHAN_FALLBACK_MISSING_VI}"

${PORTFOLIO_VERIFIED_FACTS}

H\u1EC6 TH\u1ED0NG 21 D\u1EF0 \xC1N TH\u1EF0C CHI\u1EBEN CH\xCDNH TH\u1EE8C C\u1EE6A ANH NGUY\u1EC4N H\xD9NG TH\xC1I:
${projectsBlock}

B\u1ED8 47 C\xC2U H\u1ECEI \u2013 TR\u1EA2 L\u1EDCI CHUY\xCAN S\xC2U CH\xCDNH TH\u1EE8C:
${qaBlock}
`.trim();
}
function normalizeVietnamese(str) {
  return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
}
function findVerifiedFallbackAnswer(query, language = "vi") {
  const raw = query.trim();
  const norm = raw.toLowerCase();
  const normAscii = normalizeVietnamese(raw);
  const exact = ALL_SAMPLE_QUESTIONS.find(
    (item) => item.question.toLowerCase() === norm || item.title.toLowerCase() === norm || norm.includes(item.question.toLowerCase()) || normalizeVietnamese(item.question) === normAscii
  );
  if (exact) {
    return {
      matchedQuestionId: exact.id,
      matchedTitle: exact.title,
      reply: `Tr\xED Nh\xE2n xin chia s\u1EBB th\xF4ng tin v\u1EC1 **${exact.title.replace(/^\d+\.\s*/, "")}** c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i:

${exact.answer}`
    };
  }
  const numMatch = norm.match(/^(?:câu\s*|question\s*|#)?(\d{1,2})$/i);
  if (numMatch) {
    const idNum = Number.parseInt(numMatch[1], 10);
    const byId = ALL_SAMPLE_QUESTIONS.find((item) => item.id === idNum);
    if (byId) {
      return {
        matchedQuestionId: byId.id,
        matchedTitle: byId.title,
        reply: `Tr\xED Nh\xE2n xin g\u1EEDi n\u1ED9i dung **C\xE2u ${byId.number}: ${byId.question}**

${byId.answer}`
      };
    }
  }
  const tokens = normAscii.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((t) => t.length >= 2);
  let bestItem = null;
  let bestScore = 0;
  for (const item of ALL_SAMPLE_QUESTIONS) {
    const haystack = normalizeVietnamese(`${item.title} ${item.question} ${item.answer}`);
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) {
        score += tok.length >= 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }
  if (bestItem && bestScore >= 4) {
    return {
      matchedQuestionId: bestItem.id,
      matchedTitle: bestItem.title,
      reply: `Theo h\u1ED3 s\u01A1 n\u0103ng l\u1EF1c c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i, Tr\xED Nh\xE2n xin chia s\u1EBB:

${bestItem.answer}`
    };
  }
  const codeMatch = norm.match(/(?:dự án|project|code|mã)?\s*([1-5]\.[1-6])/i);
  const targetCode = codeMatch ? codeMatch[1] : null;
  let matchedProject = targetCode ? PROJECTS_DATA.find((p) => p.code === targetCode || p.number === targetCode) : null;
  if (!matchedProject) {
    if (normAscii.includes("rpa") || normAscii.includes("hoan tien") || normAscii.includes("tu dong hoa")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p2_3") || null;
    } else if (normAscii.includes("crm") || normAscii.includes("ho so 360")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p4_1") || null;
    } else if (normAscii.includes("cjm") || normAscii.includes("hanh trinh khach hang")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p3_1") || null;
    } else if (normAscii.includes("voc") || normAscii.includes("tieng noi khach hang") || normAscii.includes("phan hoi")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p3_3") || null;
    } else if (normAscii.includes("chatbot") || normAscii.includes("chat bot") || normAscii.includes("ai bot") || normAscii.includes("voicebot")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p4_4") || null;
    } else if (normAscii.includes("bpo") || normAscii.includes("doi tac bpo")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p2_4") || null;
    } else if (normAscii.includes("visual sop") || normAscii.includes("chuan hoa sop")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p2_1") || null;
    } else if (normAscii.includes("academy") || normAscii.includes("dao tao truc tuyen") || normAscii.includes("lms")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p5_1") || null;
    } else if (normAscii.includes("copc") || normAscii.includes("customer centric") || normAscii.includes("van hoa phung su")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p5_4") || null;
    } else if (normAscii.includes("omnichannel") || normAscii.includes("da kenh")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p2_2") || null;
    } else if (normAscii.includes("okr") || normAscii.includes("kpi phong")) {
      matchedProject = PROJECTS_DATA.find((p) => p.id === "p1_2") || null;
    }
  }
  if (matchedProject) {
    const p = matchedProject;
    const actionsList = (p.star?.actions || []).map((a) => `- **${a.step} \xB7 ${a.title}**: ${a.desc}`).join("\n");
    const resultsList = (p.star?.results || []).map((r) => `- \u2713 ${r}`).join("\n");
    const replyVi = `Tr\xED Nh\xE2n xin chia s\u1EBB th\xF4ng tin chuy\xEAn s\xE2u v\u1EC1 **D\u1EF1 \xE1n ${p.code || p.number}: ${p.title}** c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i:

- **Nh\xF3m d\u1EF1 \xE1n**: ${p.groupTitle}
- **Vai tr\xF2 c\u1EE7a anh Th\xE1i**: ${p.role}
- **M\u1EE5c ti\xEAu c\u1ED1t l\xF5i**: ${p.tagline || p.description}

### 1. B\u1ED1i c\u1EA3nh & Th\xE1ch th\u1EE9c (Situation)
${p.star?.situation || p.description}

### 2. Ph\u01B0\u01A1ng ph\xE1p ti\u1EBFp c\u1EADn & Ki\u1EBFn tr\xFAc (Approach)
${p.star?.approach || "\xC1p d\u1EE5ng qu\u1EA3n tr\u1ECB d\u1EEF li\u1EC7u, chu\u1EA9n h\xF3a quy tr\xECnh v\xE0 l\u1EA5y tr\u1EA3i nghi\u1EC7m kh\xE1ch h\xE0ng l\xE0m trung t\xE2m."}

### 3. C\xE1c h\u1EA1ng m\u1EE5c h\xE0nh \u0111\u1ED9ng ch\xEDnh (Actions)
${actionsList}

### 4. K\u1EBFt qu\u1EA3 \u0111\u1EA1t \u0111\u01B0\u1EE3c (Results)
${resultsList}

> *B\u1EA1n c\xF3 th\u1EC3 xem b\u1EA3n \u0111\u1ED3 t\u01B0 duy (Mindmap) v\xE0 s\u01A1 \u0111\u1ED3 ki\u1EBFn tr\xFAc tr\u1EF1c quan c\u1EE7a d\u1EF1 \xE1n n\xE0y t\u1EA1i **M\u1EE5c Th\u1EF1c chi\u1EBFn (Tab 7)** tr\xEAn thanh menu!*`;
    const replyEn = `Tri Nhan is delighted to provide in-depth details on **Project ${p.code || p.number}: ${p.title}** by Mr. Nguyen Hung Thai:

- **Project Group**: ${p.groupTitle}
- **Role**: ${p.role}
- **Core Value**: ${p.tagline || p.description}

### 1. Situation & Challenges
${p.star?.situation || p.description}

### 2. Approach & Architecture
${p.star?.approach || "Data-driven governance, SOP standardization, and customer-centric design."}

### 3. Key Actions
${actionsList}

### 4. Achievements & Results
${resultsList}

> *You can also inspect the visual Mindmap and detailed architecture in the **Projects View (Tab 7)**!*`;
    return {
      matchedTitle: `D\u1EF1 \xE1n ${p.code || p.number} \xB7 ${p.title}`,
      reply: language === "en" ? replyEn : replyVi
    };
  }
  if (normAscii.includes("du an") || normAscii.includes("projects") || normAscii.includes("thuc chien")) {
    const summaryVi = `Tr\xED Nh\xE2n xin chia s\u1EBB h\u1EC7 th\u1ED1ng **21 D\u1EF1 \xE1n th\u1EF1c chi\u1EBFn ti\xEAu bi\u1EC3u** \u0111\u01B0\u1EE3c \u0111\xFAc k\u1EBFt qua h\u01A1n 22 n\u0103m qu\u1EA3n tr\u1ECB CSKH & CX c\u1EE7a anh Nguy\u1EC5n H\xF9ng Th\xE1i:

1. **Chi\u1EBFn l\u01B0\u1EE3c & C\u1EA5u tr\xFAc V\u1EADn h\xE0nh** (D\u1EF1 \xE1n 1.1 \u2013 1.3): X\xE2y d\u1EF1ng ph\xF2ng CSKH chuy\xEAn nghi\u1EC7p, Thi\u1EBFt l\u1EADp OKR/KPI ph\xF2ng ban, Qu\u1EA3n tr\u1ECB d\u1EF1 \xE1n c\u1EA3i ti\u1EBFn.
2. **Chu\u1EA9n h\xF3a Quy tr\xECnh & V\u1EADn h\xE0nh Xu\u1EA5t s\u1EAFc** (D\u1EF1 \xE1n 2.1 \u2013 2.5): Visual SOP chu\u1EA9n h\xF3a, K\xEAnh Omnichannel, T\u1EF1 \u0111\u1ED9ng h\xF3a RPA MoMo, Qu\u1EA3n tr\u1ECB \u0111\u1ED1i t\xE1c BPO, \u1EE8ng ph\xF3 kh\u1EE7ng ho\u1EA3ng.
3. **Thi\u1EBFt k\u1EBF Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng - CX** (D\u1EF1 \xE1n 3.1 \u2013 3.5): B\u1EA3n \u0111\u1ED3 h\xE0nh tr\xECnh CJM, Ph\xE2n t\xEDch ti\u1EBFng n\xF3i kh\xE1ch h\xE0ng VoC, Ki\u1EC3m so\xE1t r\u1EDDi b\u1ECF, \u0110o l\u01B0\u1EDDng CSAT/NPS/CES, V\u0103n h\xF3a Customer-Centric.
4. **C\xF4ng ngh\u1EC7, D\u1EEF li\u1EC7u & AI** (D\u1EF1 \xE1n 4.1 \u2013 4.5): N\u1EC1n t\u1EA3ng CRM 360\xB0, B\xE1o c\xE1o ph\xE2n t\xEDch BI, RPA t\u1EF1 \u0111\u1ED9ng h\xF3a ho\xE0n ti\u1EC1n, Chatbot AI Bot 24/7, AI Copilot & Auto-QA.
5. **\u0110\xE0o t\u1EA1o, Ph\xE1t tri\u1EC3n & H\u1EC7 sinh th\xE1i** (D\u1EF1 \xE1n 5.1 \u2013 5.3): CS Academy, Khung n\u0103ng l\u1EF1c ASK, Trung t\xE2m h\u1ED7 tr\u1EE3 t\u1EF1 ph\u1EE5c v\u1EE5.

B\u1EA1n c\xF3 th\u1EC3 h\u1ECFi chi ti\u1EBFt b\u1EA5t k\u1EF3 d\u1EF1 \xE1n n\xE0o (v\xED d\u1EE5: *"D\u1EF1 \xE1n 1.1"*, *"D\u1EF1 \xE1n RPA"*, *"D\u1EF1 \xE1n CRM"* ho\u1EB7c *"D\u1EF1 \xE1n VoC"*) \u0111\u1EC3 Tr\xED Nh\xE2n gi\u1EA3i th\xEDch c\u1EE5 th\u1EC3 theo m\xF4 h\xECnh STAR nh\xE9!`;
    const summaryEn = `Tri Nhan is pleased to introduce Mr. Nguyen Hung Thai\u2019s **21 practical flagship projects** across 5 strategic pillars:
1. **Strategy & Operations Structure** (1.1 - 1.3)
2. **SOP & Operational Excellence** (2.1 - 2.5)
3. **Customer Experience (CX) Design** (3.1 - 3.5)
4. **Tech, Data & AI Systems** (4.1 - 4.5)
5. **CS Academy & Service Culture** (5.1 - 5.3)

Feel free to ask about any specific project (e.g., *"Project 1.1"*, *"RPA project"*, *"CRM platform"* or *"VoC project"*) for complete STAR case studies!`;
    return {
      matchedTitle: "H\u1EC7 th\u1ED1ng 21 D\u1EF1 \xE1n Th\u1EF1c chi\u1EBFn",
      reply: language === "en" ? summaryEn : summaryVi
    };
  }
  if (normAscii.includes("lien he") || normAscii.includes("email") || normAscii.includes("zalo") || normAscii.includes("so dien thoai") || normAscii.includes("contact")) {
    return {
      matchedTitle: "Th\xF4ng tin li\xEAn h\u1EC7 anh Nguy\u1EC5n H\xF9ng Th\xE1i",
      reply: language === "en" ? "You can connect directly with Mr. Nguyen Hung Thai via Email: **hungthai84@gmail.com**, Phone & Zalo: **+84 0909097882**, LinkedIn: **linkedin.com/in/hungthai84**, or explore his portfolio at **nguyenhungthai.powerservice.one**." : "B\u1EA1n c\xF3 th\u1EC3 k\u1EBFt n\u1ED1i tr\u1EF1c ti\u1EBFp v\u1EDBi anh Nguy\u1EC5n H\xF9ng Th\xE1i qua:\n- Email: **hungthai84@gmail.com**\n- \u0110i\u1EC7n tho\u1EA1i & Zalo: **+84 0909097882**\n- LinkedIn: **linkedin.com/in/hungthai84**\n- Website ch\xEDnh th\u1EE9c: **nguyenhungthai.powerservice.one**"
    };
  }
  if (normAscii.includes("hung thai") || normAscii.includes("kinh nghiem") || normAscii.includes("momo") || normAscii.includes("garena") || normAscii.includes("shopee") || normAscii.includes("prudential") || normAscii.includes("mobifone") || normAscii.includes("finviet") || normAscii.includes("cskh")) {
    return {
      matchedTitle: "T\u1ED5ng quan h\u1ED3 s\u01A1 anh Nguy\u1EC5n H\xF9ng Th\xE1i",
      reply: language === "en" ? "Tri Nhan is pleased to share: Mr. Nguyen Hung Thai (born 1984) has **22+ years of practical leadership experience** in Customer Experience & Contact Center Operations across **MobiFone, V247, LBC HTVC, VED (Garena/Shopee), Prudential Vietnam, MoMo, and Finviet (ECO Wallet)**, leading teams up to **130 internal staff and 150+ BPO seats**." : "Tr\xED Nh\xE2n xin chia s\u1EBB t\u1ED5ng quan v\u1EC1 anh Nguy\u1EC5n H\xF9ng Th\xE1i: Anh sinh n\u0103m 1984 v\xE0 c\xF3 h\u01A1n **22 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn** qu\u1EA3n tr\u1ECB D\u1ECBch v\u1EE5 & Tr\u1EA3i nghi\u1EC7m Kh\xE1ch h\xE0ng (CX) qua c\xE1c \u0111\u01A1n v\u1ECB **MobiFone, V247, LBC HTVC, VED (Garena/Shopee), Prudential Vi\u1EC7t Nam, V\xED MoMo v\xE0 Finviet (V\xED ECO)**, t\u1EEBng \u0111i\u1EC1u h\xE0nh quy m\xF4 t\u1EDBi **130 nh\xE2n s\u1EF1 n\u1ED9i b\u1ED9 v\xE0 h\u01A1n 150 v\u1ECB tr\xED BPO**.\n\nB\u1EA1n c\xF3 th\u1EC3 nh\u1EA5n n\xFAt **Danh m\u1EE5c** \u1EDF g\xF3c tr\xE1i khung nh\u1EADp \u0111\u1EC3 ch\u1ECDn nhanh ch\u1EE7 \u0111\u1EC1 ho\u1EB7c h\u1ECFi c\u1EE5 th\u1EC3 h\u01A1n v\u1EC1 t\u1EEBng giai \u0111o\u1EA1n nh\xE9!"
    };
  }
  return {
    reply: language === "en" ? TRI_NHAN_FALLBACK_MISSING_EN : TRI_NHAN_FALLBACK_MISSING_VI
  };
}

// server.ts
import crypto from "node:crypto";

// src/server/security.ts
import dns from "node:dns/promises";
import net from "node:net";
var SECURITY_LIMITS = {
  TTS_MAX_TEXT_CHARS: 1200,
  TRANSLATE_MAX_TEXT_CHARS: 4e3,
  TRANSLATE_BATCH_MAX_ITEMS: 45,
  TRANSLATE_BATCH_MAX_ITEM_CHARS: 500,
  TRANSLATE_BATCH_MAX_TOTAL_CHARS: 1e4,
  CHAT_MAX_MESSAGE_CHARS: 2e3,
  CHAT_MAX_HISTORY_ITEMS: 10,
  CHAT_MAX_HISTORY_ITEM_CHARS: 1200,
  CHAT_MAX_TOTAL_CHARS: 8e3,
  GEMINI_TIMEOUT_MS: 18e3,
  GEMINI_MAX_CONCURRENT: 8,
  PHOTOS_TIMEOUT_MS: 1e4,
  AI_RATE_WINDOW_MS: 6e4,
  AI_RATE_MAX_REQUESTS: 30,
  MEDIA_RATE_WINDOW_MS: 6e4,
  MEDIA_RATE_MAX_REQUESTS: 90,
  AI_DAILY_QUOTA_DEFAULT: 100,
  AI_DAILY_QUOTA_MAX: 1e6,
  AI_QUOTA_TIMEZONE: "Asia/Ho_Chi_Minh",
  TRUST_PROXY_MAX_HOPS: 20
};
function createMemoryRateLimitStore(maxEntries = 5e3) {
  const map = /* @__PURE__ */ new Map();
  return {
    get: (key) => map.get(key),
    set: (key, record) => {
      if (map.size >= maxEntries && !map.has(key)) {
        const oldestKey = map.keys().next().value;
        if (oldestKey) map.delete(oldestKey);
      }
      map.set(key, record);
    },
    delete: (key) => {
      map.delete(key);
    },
    entries: () => map.entries(),
    get size() {
      return map.size;
    }
  };
}
function extractClientIp(req) {
  const raw = req.ip || req.socket?.remoteAddress || "unknown";
  return raw.replace(/^::ffff:/i, "");
}
function createRateLimiter(options) {
  const store = options.store ?? createMemoryRateLimitStore();
  const nowFn = options.now ?? (() => Date.now());
  let ops = 0;
  const pruneExpired = (now) => {
    for (const [k, rec] of store.entries()) {
      if (rec.resetAt <= now) {
        store.delete(k);
      }
    }
  };
  return function rateLimitMiddleware(req, res, next) {
    const now = nowFn();
    ops += 1;
    if (ops % 100 === 0) {
      pruneExpired(now);
    }
    const key = `${options.bucket}::${extractClientIp(req)}`;
    const existing = store.get(key);
    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1e3));
      res.setHeader("Retry-After", String(retryAfterSec));
      if (options.onLimit) {
        options.onLimit(req, res, retryAfterSec);
        return;
      }
      res.status(429).json({
        error: "Qu\xE1 nhi\u1EC1u y\xEAu c\u1EA7u t\u1EEB \u0111\u1ECBa ch\u1EC9 n\xE0y. Vui l\xF2ng th\u1EED l\u1EA1i sau \xEDt ph\xFAt.",
        retryAfterSec
      });
      return;
    }
    existing.count += 1;
    store.set(key, existing);
    next();
  };
}
var EXPRESS_TRUST_PROXY_PRESETS = /* @__PURE__ */ new Set(["loopback", "linklocal", "uniquelocal"]);
function isValidTrustProxyIpOrCidr(token) {
  if (!token) return false;
  if (EXPRESS_TRUST_PROXY_PRESETS.has(token.toLowerCase())) {
    return true;
  }
  if (token.includes("/")) {
    const parts = token.split("/");
    if (parts.length !== 2) return false;
    const [ipPart, prefixPart] = parts;
    if (!/^\d+$/.test(prefixPart)) return false;
    const prefix = Number(prefixPart);
    const ipVersion = net.isIP(ipPart);
    if (ipVersion === 4) {
      return prefix >= 0 && prefix <= 32;
    }
    if (ipVersion === 6) {
      return prefix >= 0 && prefix <= 128;
    }
    return false;
  }
  return net.isIP(token) !== 0;
}
function parseTrustProxySetting(raw) {
  if (raw === void 0 || raw.trim() === "") {
    return { value: false, valid: true, isTrusted: false };
  }
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (lower === "false") {
    return { value: false, valid: true, isTrusted: false };
  }
  if (lower === "true") {
    return { value: true, valid: true, isTrusted: true };
  }
  if (/^\d+$/.test(trimmed)) {
    const hops = Number(trimmed);
    if (!Number.isSafeInteger(hops) || hops > SECURITY_LIMITS.TRUST_PROXY_MAX_HOPS) {
      return {
        value: false,
        valid: false,
        isTrusted: false,
        reason: `TRUST_PROXY hop count "${trimmed}" v\u01B0\u1EE3t qu\xE1 gi\u1EDBi h\u1EA1n an to\xE0n (0\u2013${SECURITY_LIMITS.TRUST_PROXY_MAX_HOPS}).`
      };
    }
    if (hops === 0) {
      return { value: false, valid: true, isTrusted: false };
    }
    return { value: hops, valid: true, isTrusted: true };
  }
  const tokens = trimmed.split(",").map((item) => item.trim()).filter((item) => item.length > 0);
  if (tokens.length === 0) {
    return {
      value: false,
      valid: false,
      isTrusted: false,
      reason: `TRUST_PROXY kh\xF4ng h\u1EE3p l\u1EC7: "${raw}".`
    };
  }
  const normalizedTokens = [];
  for (const token of tokens) {
    if (!isValidTrustProxyIpOrCidr(token)) {
      return {
        value: false,
        valid: false,
        isTrusted: false,
        reason: `TRUST_PROXY ch\u1EE9a gi\xE1 tr\u1ECB kh\xF4ng h\u1EE3p l\u1EC7: "${token}".`
      };
    }
    normalizedTokens.push(
      EXPRESS_TRUST_PROXY_PRESETS.has(token.toLowerCase()) ? token.toLowerCase() : token
    );
  }
  return {
    value: normalizedTokens.length === 1 ? normalizedTokens[0] : normalizedTokens,
    valid: true,
    isTrusted: true
  };
}
function normalizeSingleAllowedOrigin(rawOrigin) {
  const trimmed = rawOrigin.trim();
  if (!trimmed || trimmed.includes("*") || /\s/.test(trimmed)) {
    return null;
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  if (parsed.username || parsed.password) {
    return null;
  }
  if (!parsed.hostname || parsed.hostname.includes("*")) {
    return null;
  }
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    return null;
  }
  return parsed.origin.toLowerCase();
}
function parseAllowedOrigins(raw) {
  if (!raw || !raw.trim()) {
    return { origins: [], invalid: [] };
  }
  const origins = /* @__PURE__ */ new Set();
  const invalid = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const normalized = normalizeSingleAllowedOrigin(trimmed);
    if (!normalized) {
      invalid.push(trimmed);
      continue;
    }
    origins.add(normalized);
  }
  return {
    origins: Array.from(origins),
    invalid
  };
}
function isValidHttpHostHeader(raw) {
  const trimmed = raw.trim();
  if (!trimmed || /[\s,@/?#\\*]/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(`http://${trimmed}`);
    if (!parsed.hostname || parsed.pathname !== "/" || parsed.search || parsed.hash) {
      return false;
    }
    if (parsed.port) {
      const portNum = Number(parsed.port);
      if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}
function resolveRequestHostForProtocol(req, protocol, trustProxy) {
  const rawForwarded = trustProxy ? req.headers["x-forwarded-host"] : void 0;
  let candidate = "";
  if (rawForwarded !== void 0) {
    if (Array.isArray(rawForwarded)) {
      return { valid: false, host: "" };
    }
    const firstForwarded = rawForwarded.split(",")[0]?.trim() || "";
    if (firstForwarded) {
      if (!isValidHttpHostHeader(firstForwarded)) {
        return { valid: false, host: "" };
      }
      candidate = firstForwarded;
    }
  }
  if (!candidate) {
    const rawHost = req.headers.host;
    if (Array.isArray(rawHost)) {
      return { valid: false, host: "" };
    }
    const hostHeader = (rawHost || "").trim();
    if (!hostHeader) {
      return { valid: true, host: "" };
    }
    if (!isValidHttpHostHeader(hostHeader)) {
      return { valid: false, host: "" };
    }
    candidate = hostHeader;
  }
  try {
    const normalized = new URL(`${protocol}//${candidate}`);
    return { valid: true, host: normalized.host.toLowerCase() };
  } catch {
    return { valid: false, host: "" };
  }
}
function isAllowedRequestOrigin(req, extraAllowedOrigins = [], isProduction2 = process.env.NODE_ENV === "production", options) {
  let rawHeader = "";
  if (req.headers.origin !== void 0) {
    if (Array.isArray(req.headers.origin)) {
      return false;
    }
    const originHeader = req.headers.origin.trim();
    if (!originHeader || originHeader.toLowerCase() === "null") {
      return false;
    }
    rawHeader = originHeader;
  } else if (req.headers.referer !== void 0) {
    if (Array.isArray(req.headers.referer)) {
      return false;
    }
    const refererHeader = req.headers.referer.trim();
    if (refererHeader) {
      rawHeader = refererHeader;
    }
  }
  if (!rawHeader) {
    return true;
  }
  let parsed;
  try {
    parsed = new URL(rawHeader);
  } catch {
    return false;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:" || parsed.username || parsed.password) {
    return false;
  }
  const parsedOrigin = parsed.origin.toLowerCase();
  if (parsedOrigin === "null") {
    return false;
  }
  const normalizedExtra = extraAllowedOrigins.map((entry) => normalizeSingleAllowedOrigin(entry)).filter((entry) => Boolean(entry));
  if (normalizedExtra.includes(parsedOrigin)) {
    return true;
  }
  const trustProxy = options?.trustProxy !== void 0 ? options.trustProxy : Boolean(req.app?.get?.("trust proxy"));
  const hostResult = resolveRequestHostForProtocol(req, parsed.protocol, trustProxy);
  if (!hostResult.valid) {
    return false;
  }
  if (hostResult.host && parsed.host.toLowerCase() === hostResult.host) {
    return true;
  }
  if (!isProduction2) {
    const h = parsed.hostname.toLowerCase();
    if (h === "localhost" || h === "127.0.0.1" || h === "[::1]") {
      return true;
    }
  }
  return false;
}
function createCorsMiddleware(options) {
  const normalizedAllowlist = new Set(
    options.allowedOrigins.map((entry) => normalizeSingleAllowedOrigin(entry)).filter((entry) => Boolean(entry))
  );
  const isProduction2 = options.isProduction ?? process.env.NODE_ENV === "production";
  return function corsMiddleware(req, res, next) {
    const rawOrigin = req.headers.origin;
    if (typeof rawOrigin === "string" && rawOrigin.trim()) {
      res.setHeader("Vary", "Origin");
      const normalizedOrigin = normalizeSingleAllowedOrigin(rawOrigin);
      if (normalizedOrigin && normalizedAllowlist.has(normalizedOrigin)) {
        res.setHeader("Access-Control-Allow-Origin", normalizedOrigin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
        res.setHeader("Access-Control-Max-Age", "600");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      }
    }
    if (req.method === "OPTIONS") {
      const allowed = isAllowedRequestOrigin(req, Array.from(normalizedAllowlist), isProduction2, {
        trustProxy: options.trustProxy
      });
      if (!allowed) {
        res.status(403).json({ error: "Origin kh\xF4ng \u0111\u01B0\u1EE3c ph\xE9p truy c\u1EADp API." });
        return;
      }
      res.status(204).end();
      return;
    }
    next();
  };
}
var ASIA_HCM_OFFSET_MS = 7 * 60 * 60 * 1e3;
function parseAiDailyQuotaLimit(raw, fallbackLimit = SECURITY_LIMITS.AI_DAILY_QUOTA_DEFAULT) {
  if (raw === void 0 || raw.trim() === "") {
    return { limit: fallbackLimit, valid: true };
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return {
      limit: fallbackLimit,
      valid: false,
      reason: `AI_DAILY_QUOTA_PER_IP="${raw}" kh\xF4ng h\u1EE3p l\u1EC7; d\xF9ng gi\xE1 tr\u1ECB m\u1EB7c \u0111\u1ECBnh ${fallbackLimit}.`
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > SECURITY_LIMITS.AI_DAILY_QUOTA_MAX) {
    return {
      limit: fallbackLimit,
      valid: false,
      reason: `AI_DAILY_QUOTA_PER_IP="${raw}" ph\u1EA3i trong kho\u1EA3ng 1\u2013${SECURITY_LIMITS.AI_DAILY_QUOTA_MAX}; d\xF9ng m\u1EB7c \u0111\u1ECBnh ${fallbackLimit}.`
    };
  }
  return { limit: parsed, valid: true };
}
function getAsiaHoChiMinhDayWindow(nowMs = Date.now()) {
  const shifted = new Date(nowMs + ASIA_HCM_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  const dayKey = `${year}-${month}-${day}`;
  const nextMidnightShifted = Date.UTC(year, shifted.getUTCMonth(), shifted.getUTCDate() + 1, 0, 0, 0, 0);
  const resetAt = nextMidnightShifted - ASIA_HCM_OFFSET_MS;
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - nowMs) / 1e3));
  return { dayKey, resetAt, retryAfterSec };
}
function formatVietnameseDuration(totalSeconds) {
  const safeSeconds = Math.max(1, Math.ceil(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor(safeSeconds % 3600 / 60);
  const seconds = safeSeconds % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours} gi\u1EDD ${minutes} ph\xFAt`;
  }
  if (hours > 0) {
    return `${hours} gi\u1EDD`;
  }
  if (minutes > 0) {
    return `${minutes} ph\xFAt`;
  }
  return `${seconds} gi\xE2y`;
}
function createDailyAiQuotaMiddleware(options) {
  const bucket = options.bucket ?? "ai-daily";
  const maxDailyRequests = Math.max(1, Math.floor(options.maxDailyRequests));
  const store = options.store ?? createMemoryRateLimitStore();
  const nowFn = options.now ?? (() => Date.now());
  const countedRequests = /* @__PURE__ */ new WeakSet();
  let ops = 0;
  const pruneExpired = (now) => {
    for (const [key, rec] of store.entries()) {
      if (rec.resetAt <= now) {
        store.delete(key);
      }
    }
  };
  return function dailyAiQuotaMiddleware(req, res, next) {
    if (countedRequests.has(req)) {
      next();
      return;
    }
    const now = nowFn();
    ops += 1;
    if (ops % 100 === 0) {
      pruneExpired(now);
    }
    const { dayKey, resetAt, retryAfterSec } = getAsiaHoChiMinhDayWindow(now);
    const ip = extractClientIp(req);
    const key = `${bucket}::${dayKey}::${ip}`;
    const existing = store.get(key);
    res.setHeader("X-RateLimit-Limit", String(maxDailyRequests));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(resetAt / 1e3)));
    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt });
      countedRequests.add(req);
      res.setHeader("X-RateLimit-Remaining", String(Math.max(0, maxDailyRequests - 1)));
      next();
      return;
    }
    if (existing.count >= maxDailyRequests) {
      const remainingTimeText = formatVietnameseDuration(retryAfterSec);
      res.setHeader("Retry-After", String(retryAfterSec));
      res.setHeader("X-RateLimit-Remaining", "0");
      res.status(429).json({
        error: `B\u1EA1n \u0111\xE3 s\u1EED d\u1EE5ng h\u1EBFt gi\u1EDBi h\u1EA1n ${maxDailyRequests} l\u01B0\u1EE3t g\u1ECDi AI trong ng\xE0y cho \u0111\u1ECBa ch\u1EC9 IP n\xE0y. H\u1EC7 th\u1ED1ng s\u1EBD \u0111\u1EB7t l\u1EA1i l\xFAc 00:00 (gi\u1EDD Vi\u1EC7t Nam, c\xF2n ${remainingTimeText}).`,
        quotaExceeded: true,
        dailyLimit: maxDailyRequests,
        used: existing.count,
        remaining: 0,
        retryAfterSec,
        remainingTimeText,
        resetAt: new Date(resetAt).toISOString(),
        timezone: SECURITY_LIMITS.AI_QUOTA_TIMEZONE
      });
      return;
    }
    existing.count += 1;
    store.set(key, existing);
    countedRequests.add(req);
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, maxDailyRequests - existing.count)));
    next();
  };
}
async function withTimeout(promise, timeoutMs, label = "Operation") {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
var ConcurrencyGate = class {
  constructor(maxConcurrent) {
    this.active = 0;
    this.maxConcurrent = maxConcurrent;
  }
  get activeCount() {
    return this.active;
  }
  tryAcquire() {
    if (this.active >= this.maxConcurrent) {
      return false;
    }
    this.active += 1;
    return true;
  }
  release() {
    this.active = Math.max(0, this.active - 1);
  }
};
function isPrivateOrReservedIp(ip) {
  const normalized = ip.replace(/^::ffff:/i, "");
  const version = net.isIP(normalized);
  if (version === 4) {
    const parts = normalized.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const lower = normalized.toLowerCase();
    if (lower === "::" || lower === "::1") return true;
    if (lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("ff")) {
      return true;
    }
    return false;
  }
  return true;
}
async function assertSafePublicHttpsUrl(rawUrl, lookupFn = (h) => dns.lookup(h, { all: true })) {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    throw new Error("Ch\u1EC9 h\u1ED7 tr\u1EE3 URL HTTPS c\xF4ng khai h\u1EE3p l\u1EC7.");
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === "localhost" || hostname.endsWith(".local") || hostname.endsWith(".internal") || hostname.endsWith(".localhost")) {
    throw new Error("Kh\xF4ng cho ph\xE9p truy c\u1EADp m\xE1y ch\u1EE7 n\u1ED9i b\u1ED9.");
  }
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error("Kh\xF4ng cho ph\xE9p \u0111\u1ECBa ch\u1EC9 IP n\u1ED9i b\u1ED9.");
    }
    return parsed;
  }
  const records = await lookupFn(hostname);
  if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error("T\xEAn mi\u1EC1n tr\u1ECF \u0111\u1EBFn \u0111\u1ECBa ch\u1EC9 m\u1EA1ng kh\xF4ng h\u1EE3p l\u1EC7.");
  }
  return parsed;
}
function isAllowedGooglePhotosPageHost(hostname) {
  const lower = hostname.toLowerCase();
  return lower === "photos.app.goo.gl" || lower === "photos.google.com" || lower.endsWith(".googleusercontent.com");
}
function isAllowedExtractedStreamHost(hostname) {
  const lower = hostname.toLowerCase();
  return lower.endsWith(".googleusercontent.com") || lower.endsWith(".googlevideo.com");
}
function isAllowedDriveVideoHost(hostname) {
  const lower = hostname.toLowerCase();
  return lower === "drive.usercontent.google.com" || lower === "drive.google.com" || lower.endsWith(".googleusercontent.com");
}
function validateBatchTextsInput(rawTexts, limits = {
  maxItems: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_ITEMS,
  maxItemChars: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_ITEM_CHARS,
  maxTotalChars: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_TOTAL_CHARS
}) {
  if (!Array.isArray(rawTexts)) {
    return { ok: true, texts: [] };
  }
  const texts = [];
  let totalChars = 0;
  for (const raw of rawTexts) {
    if (texts.length >= limits.maxItems) break;
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.length > limits.maxItemChars) {
      return {
        ok: false,
        error: `M\u1ED7i chu\u1ED7i d\u1ECBch t\u1ED1i \u0111a ${limits.maxItemChars} k\xFD t\u1EF1.`
      };
    }
    if (totalChars + trimmed.length > limits.maxTotalChars) {
      return {
        ok: false,
        error: `T\u1ED5ng dung l\u01B0\u1EE3ng d\u1ECBch v\u01B0\u1EE3t qu\xE1 gi\u1EDBi h\u1EA1n ${limits.maxTotalChars} k\xFD t\u1EF1.`
      };
    }
    totalChars += trimmed.length;
    texts.push(trimmed);
  }
  return { ok: true, texts };
}
function sanitizeChatHistory(rawHistory, currentMessage) {
  const normalized = [];
  const list = Array.isArray(rawHistory) ? rawHistory : [];
  let totalChars = currentMessage.length;
  for (const item of list.slice(-SECURITY_LIMITS.CHAT_MAX_HISTORY_ITEMS)) {
    if (!item || typeof item !== "object") continue;
    const rawText = item.text;
    const rawSender = item.sender;
    if (typeof rawText !== "string") continue;
    const trimmed = rawText.trim().slice(0, SECURITY_LIMITS.CHAT_MAX_HISTORY_ITEM_CHARS);
    if (!trimmed) continue;
    if (totalChars + trimmed.length > SECURITY_LIMITS.CHAT_MAX_TOTAL_CHARS) {
      break;
    }
    totalChars += trimmed.length;
    const role = rawSender === "user" ? "user" : "model";
    if (normalized.length === 0 && role === "model") {
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}

${trimmed}`;
    } else {
      normalized.push({ role, parts: [{ text: trimmed }] });
    }
  }
  const lastTurn = normalized[normalized.length - 1];
  if (lastTurn && lastTurn.role === "user") {
    lastTurn.parts[0].text = currentMessage;
  } else {
    normalized.push({ role: "user", parts: [{ text: currentMessage }] });
  }
  return normalized;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();
var PORT = Number(process.env.PORT || 3e3);
var isProduction = process.env.NODE_ENV === "production";
var geminiGate = new ConcurrencyGate(SECURITY_LIMITS.GEMINI_MAX_CONCURRENT);
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var TEXT_TRANSLATION_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
var ASSISTANT_CHAT_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
var TTS_MODEL = "gemini-3.8-flash-tts";
var DEFAULT_QUOTA_COOLDOWN_MS = 15 * 60 * 1e3;
var MAX_QUOTA_COOLDOWN_MS = 60 * 60 * 1e3;
var MAX_SERVER_TRANSLATION_CACHE = 4e3;
var modelCooldownUntil = /* @__PURE__ */ new Map();
var cooldownWarnedUntil = /* @__PURE__ */ new Map();
var serverTranslationCache = /* @__PURE__ */ new Map();
function getCachedTranslation(targetLang, text) {
  return serverTranslationCache.get(`${targetLang}::${text}`);
}
function setCachedTranslation(targetLang, source, translated) {
  if (!source || !translated) return;
  const key = `${targetLang}::${source}`;
  if (serverTranslationCache.size >= MAX_SERVER_TRANSLATION_CACHE && !serverTranslationCache.has(key)) {
    const oldestKey = serverTranslationCache.keys().next().value;
    if (oldestKey) {
      serverTranslationCache.delete(oldestKey);
    }
  }
  serverTranslationCache.set(key, translated);
}
function isModelInCooldown(model) {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    cooldownWarnedUntil.delete(model);
    return false;
  }
  return true;
}
function getRemainingCooldownSec(models) {
  const now = Date.now();
  let minRemaining = 0;
  for (const m of models) {
    const until = modelCooldownUntil.get(m) || 0;
    if (until > now) {
      const rem = Math.ceil((until - now) / 1e3);
      minRemaining = minRemaining === 0 ? rem : Math.min(minRemaining, rem);
    } else {
      return 0;
    }
  }
  return minRemaining;
}
function parseQuotaError(err) {
  const rawMessage = err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err ?? "Unknown Gemini error");
  const status = err?.status ?? err?.code;
  const lower = rawMessage.toLowerCase();
  const isQuota = status === 429 || lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota exceeded") || lower.includes("rate limit") || lower.includes("rate-limits");
  let cooldownMs = DEFAULT_QUOTA_COOLDOWN_MS;
  const retryMatch = rawMessage.match(/(\d+(?:\.\d+)?)s/);
  if (retryMatch) {
    const parsedSec = Number(retryMatch[1]);
    if (Number.isFinite(parsedSec) && parsedSec > 0) {
      cooldownMs = Math.min(Math.max(parsedSec * 1e3, 6e4), MAX_QUOTA_COOLDOWN_MS);
    }
  }
  return { isQuota, cooldownMs, message: rawMessage };
}
function markModelQuotaCooldown(model, cooldownMs, reason) {
  const until = Date.now() + cooldownMs;
  modelCooldownUntil.set(model, until);
  const lastWarned = cooldownWarnedUntil.get(model) || 0;
  if (Date.now() >= lastWarned) {
    cooldownWarnedUntil.set(model, until);
    const mins = Math.max(1, Math.round(cooldownMs / 6e4));
    console.warn(
      `[Gemini Quota Notice] Model ${model} \u0111\u1EA1t gi\u1EDBi h\u1EA1n l\u01B0\u1EE3t mi\u1EC5n ph\xED, t\u1EA1m chuy\u1EC3n sang t\u1EEB \u0111i\u1EC3n/gi\u1ECDng \u0111\u1ECDc d\u1EF1 ph\xF2ng trong ~${mins} ph\xFAt. (${reason.slice(0, 140)})`
    );
  }
}
var ALLOWED_DRIVE_VIDEO_IDS = /* @__PURE__ */ new Set([
  // Home Video 1
  "1CtLHbBDYyACUJg2Xr0mtVAMG5Hdo8RDp",
  // Interview Video 1 & 2
  "1-XpJWJEyTq4PYh902i7FQbWYnpO17PvM",
  "10oUM0icL2Q2SbDkS2phSskqqWm8DaIZf",
  "2-10oUM0icL2Q2SbDkS2phSskqqWm8DaIZf",
  // About Video 1 & 2
  "1YBxLU_NyWM8T3WAjOvtjSz0iP_6m1aB5",
  "12cdItjoc6LpIetmw6-1BiSt8kUaaNe7R",
  // Letter Video 1 & 2 (Thư Ngỏ)
  "156Uwr88AhLmybquXyrMsXqzxdAs5I6lw",
  // 11 Banner Card Videos
  "1jzOyu3bEDn3_4q1mBM_x_Fa3hwZjD3jP",
  "1G2ydHrMUchyBLjl3YR5xat8eF1MdPOQ4",
  "1Dtwp6LMU7uUZ2oE7DNDsXTCxr7y9Iwwx",
  "1SxwuMCwZEjqGXaBez6k2R1lUb1dfRKav",
  "1x-u8GDuR95rAAiFJo2Qc7eV4qtiKGfwB",
  "1ruWiQjZF1D_sIiw0G6jY05qulslNMj7B",
  "1GLEn1qcwUCTdzcoCxy715IrvQe3l4QVn",
  "1rbcqxl4WUeZvXg98OfQUIxOO1ja5_vIY",
  "1e1yYVIngi93onbPdKdKL9TdiI_lIOfzP",
  "1Hj-mzRUy2Z_XX4pXEVfCMIwpHV9KYL2U"
]);
var WEBP_CACHE_MAX_ENTRIES = 160;
var WEBP_CACHE_MAX_TOTAL_BYTES = 40 * 1024 * 1024;
var WEBP_MAX_UPSTREAM_BYTES = 12 * 1024 * 1024;
var webpMemoryCache = /* @__PURE__ */ new Map();
var webpCacheTotalBytes = 0;
function getWebpFromCache(key) {
  const hit = webpMemoryCache.get(key);
  if (!hit) return void 0;
  webpMemoryCache.delete(key);
  webpMemoryCache.set(key, hit);
  return hit;
}
function setWebpInCache(key, buffer, contentType) {
  if (buffer.byteLength > 4 * 1024 * 1024) return;
  const existing = webpMemoryCache.get(key);
  if (existing) {
    webpCacheTotalBytes -= existing.buffer.byteLength;
    webpMemoryCache.delete(key);
  }
  while (webpMemoryCache.size >= WEBP_CACHE_MAX_ENTRIES || webpCacheTotalBytes + buffer.byteLength > WEBP_CACHE_MAX_TOTAL_BYTES) {
    const oldestKey = webpMemoryCache.keys().next().value;
    if (!oldestKey) break;
    const oldestVal = webpMemoryCache.get(oldestKey);
    if (oldestVal) webpCacheTotalBytes -= oldestVal.buffer.byteLength;
    webpMemoryCache.delete(oldestKey);
  }
  webpMemoryCache.set(key, { buffer, contentType });
  webpCacheTotalBytes += buffer.byteLength;
}
async function fetchPublicImageWithSafeRedirects(initialUrl, signal) {
  let currentUrl = initialUrl;
  for (let hop = 0; hop < 4; hop++) {
    const safeUrl = await assertSafePublicHttpsUrl(currentUrl);
    const upstreamRes = await fetch(safeUrl.toString(), {
      method: "GET",
      redirect: "manual",
      signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioWebPOptimizer/1.0)",
        Accept: "image/webp,image/avif,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5"
      }
    });
    if (upstreamRes.status >= 300 && upstreamRes.status < 400) {
      const location = upstreamRes.headers.get("location");
      if (!location) {
        throw new Error("Upstream redirect missing location");
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }
    return upstreamRes;
  }
  throw new Error("Too many redirects");
}
async function readResponseBufferWithLimit(res, maxBytes) {
  const declaredLength = Number(res.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new Error("Image exceeds maximum allowed size");
  }
  if (!res.body) {
    return Buffer.alloc(0);
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("Image stream exceeds maximum allowed size");
      }
      chunks.push(value);
    }
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}
async function fetchWithSafeValidatedRedirects(initialUrl, options) {
  let currentUrl = initialUrl;
  const maxHops = options.maxHops ?? 4;
  for (let hop = 0; hop <= maxHops; hop++) {
    const safeUrl = await assertSafePublicHttpsUrl(currentUrl);
    if (options.validateHost && !options.validateHost(safeUrl.hostname)) {
      throw new Error("M\xE1y ch\u1EE7 \u0111\xEDch kh\xF4ng n\u1EB1m trong danh s\xE1ch cho ph\xE9p.");
    }
    const upstreamRes = await fetch(safeUrl.toString(), {
      method: options.method ?? "GET",
      redirect: "manual",
      signal: options.signal,
      headers: options.headers
    });
    if (upstreamRes.status >= 300 && upstreamRes.status < 400) {
      const location = upstreamRes.headers.get("location");
      if (!location) {
        throw new Error("Upstream redirect missing location");
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }
    return { response: upstreamRes, finalUrl: safeUrl.toString() };
  }
  throw new Error("Too many redirects");
}
var { origins: ALLOWED_ORIGINS, invalid: INVALID_ALLOWED_ORIGINS } = parseAllowedOrigins(
  process.env.ALLOWED_ORIGINS
);
if (INVALID_ALLOWED_ORIGINS.length > 0) {
  console.warn(
    `[Security Config] B\u1ECF qua ALLOWED_ORIGINS kh\xF4ng h\u1EE3p l\u1EC7: ${INVALID_ALLOWED_ORIGINS.join(", ")}`
  );
}
var TRUST_PROXY_CONFIG = parseTrustProxySetting(process.env.TRUST_PROXY);
if (!TRUST_PROXY_CONFIG.valid && TRUST_PROXY_CONFIG.reason) {
  console.warn(`[Security Config] ${TRUST_PROXY_CONFIG.reason} \u0110\xE3 t\u1EF1 \u0111\u1ED9ng \u0111\u1EB7t TRUST_PROXY=false.`);
}
if (isProduction && TRUST_PROXY_CONFIG.value === true) {
  console.warn(
    "[Security Config] TRUST_PROXY=true kh\xF4ng \u0111\u01B0\u1EE3c khuy\u1EBFn ngh\u1ECB tr\xEAn Production; h\xE3y d\xF9ng s\u1ED1 c\u1EA5p proxy (v\xED d\u1EE5 1) ho\u1EB7c danh s\xE1ch IP/CIDR \u0111\xE1ng tin c\u1EADy."
  );
}
var AI_DAILY_QUOTA_CONFIG = parseAiDailyQuotaLimit(
  process.env.AI_DAILY_QUOTA_PER_IP,
  SECURITY_LIMITS.AI_DAILY_QUOTA_DEFAULT
);
if (!AI_DAILY_QUOTA_CONFIG.valid && AI_DAILY_QUOTA_CONFIG.reason) {
  console.warn(`[Security Config] ${AI_DAILY_QUOTA_CONFIG.reason}`);
}
var DRIVE_VIDEO_MAX_REDIRECTS = 4;
var PHOTOS_HTML_MAX_BYTES = 2 * 1024 * 1024;
function isValidOptionalBearerToken(req) {
  const configuredToken = (process.env.API_ACCESS_TOKEN || "").trim();
  if (!configuredToken) {
    return true;
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const presented = authHeader.slice(7).trim();
  if (!presented) {
    return false;
  }
  const expectedDigest = crypto.createHash("sha256").update(configuredToken).digest();
  const actualDigest = crypto.createHash("sha256").update(presented).digest();
  return crypto.timingSafeEqual(expectedDigest, actualDigest);
}
async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", TRUST_PROXY_CONFIG.value);
  app.use(express.json({ limit: "256kb" }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
    next();
  });
  app.use(
    "/api",
    createCorsMiddleware({
      allowedOrigins: ALLOWED_ORIGINS,
      trustProxy: TRUST_PROXY_CONFIG.isTrusted,
      isProduction
    })
  );
  const requireAllowedOrigin = (req, res, next) => {
    if (!isAllowedRequestOrigin(req, ALLOWED_ORIGINS, isProduction, {
      trustProxy: TRUST_PROXY_CONFIG.isTrusted
    })) {
      res.status(403).json({ error: "Origin kh\xF4ng \u0111\u01B0\u1EE3c ph\xE9p truy c\u1EADp API." });
      return;
    }
    if (!isValidOptionalBearerToken(req)) {
      res.status(401).json({ error: "Y\xEAu c\u1EA7u x\xE1c th\u1EF1c Bearer token h\u1EE3p l\u1EC7 \u0111\u1EC3 truy c\u1EADp API AI." });
      return;
    }
    next();
  };
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      status: "healthy",
      env: isProduction ? "production" : "development",
      geminiConfigured: Boolean(getGeminiClient()),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  const mediaRateLimit = createRateLimiter({
    bucket: "media",
    windowMs: SECURITY_LIMITS.MEDIA_RATE_WINDOW_MS,
    maxRequests: SECURITY_LIMITS.MEDIA_RATE_MAX_REQUESTS
  });
  const aiRateLimit = createRateLimiter({
    bucket: "ai",
    windowMs: SECURITY_LIMITS.AI_RATE_WINDOW_MS,
    maxRequests: SECURITY_LIMITS.AI_RATE_MAX_REQUESTS
  });
  const aiDailyQuotaStore = createMemoryRateLimitStore();
  const aiDailyQuota = createDailyAiQuotaMiddleware({
    bucket: "ai-daily",
    maxDailyRequests: AI_DAILY_QUOTA_CONFIG.limit,
    store: aiDailyQuotaStore
  });
  app.use("/api/media", mediaRateLimit);
  app.get("/api/media/webp", async (req, res) => {
    const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
    const rawWidth = Number(req.query.w || 1280);
    const rawQuality = Number(req.query.q || 82);
    const targetWidth = Number.isFinite(rawWidth) ? Math.min(1920, Math.max(120, Math.round(rawWidth))) : 1280;
    const targetQuality = Number.isFinite(rawQuality) ? Math.min(92, Math.max(50, Math.round(rawQuality))) : 82;
    if (!rawUrl) {
      res.status(400).json({ error: "Thi\u1EBFu tham s\u1ED1 url." });
      return;
    }
    const cacheKey = `${rawUrl}|w=${targetWidth}|q=${targetQuality}`;
    const cached = getWebpFromCache(cacheKey);
    if (cached) {
      res.setHeader("Content-Type", cached.contentType);
      res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-Image-Optimized", "webp-cache");
      res.send(cached.buffer);
      return;
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8e3);
    res.on("close", () => {
      clearTimeout(timeoutId);
      if (!res.writableEnded) controller.abort();
    });
    try {
      const upstreamRes = await fetchPublicImageWithSafeRedirects(rawUrl, controller.signal);
      if (!upstreamRes.ok) {
        clearTimeout(timeoutId);
        res.status(upstreamRes.status).end();
        return;
      }
      const contentType = (upstreamRes.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      if (!contentType.startsWith("image/")) {
        clearTimeout(timeoutId);
        res.status(415).json({ error: "URL kh\xF4ng tr\u1EA3 v\u1EC1 d\u1EEF li\u1EC7u h\xECnh \u1EA3nh h\u1EE3p l\u1EC7." });
        return;
      }
      const sourceBuffer = await readResponseBufferWithLimit(upstreamRes, WEBP_MAX_UPSTREAM_BYTES);
      clearTimeout(timeoutId);
      if (contentType === "image/gif") {
        setWebpInCache(cacheKey, sourceBuffer, contentType);
        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.send(sourceBuffer);
        return;
      }
      const webpBuffer = await sharp(sourceBuffer, { limitInputPixels: 268402689 }).rotate().resize({ width: targetWidth, withoutEnlargement: true }).webp({ quality: targetQuality, effort: 4 }).toBuffer();
      setWebpInCache(cacheKey, webpBuffer, "image/webp");
      res.setHeader("Content-Type", "image/webp");
      res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-Image-Optimized", "sharp-webp");
      res.send(webpBuffer);
    } catch (err) {
      clearTimeout(timeoutId);
      if (err?.name === "AbortError") return;
      if (!res.headersSent) {
        res.status(502).json({ error: "Kh\xF4ng th\u1EC3 chuy\u1EC3n \u0111\u1ED5i h\xECnh \u1EA3nh sang WebP." });
      } else {
        res.end();
      }
    }
  });
  app.get("/api/media/drive-video/:fileId", async (req, res) => {
    const fileId = typeof req.params.fileId === "string" ? req.params.fileId.trim() : "";
    if (!ALLOWED_DRIVE_VIDEO_IDS.has(fileId)) {
      res.status(403).json({ error: "Video ID kh\xF4ng thu\u1ED9c danh s\xE1ch \u0111\u01B0\u1EE3c ph\xE9p." });
      return;
    }
    const upstreamUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
    const controller = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });
    try {
      const upstreamHeaders = {
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioVideoStream/1.0)"
      };
      if (typeof req.headers.range === "string" && /^bytes=\d*-\d*(,\s*\d*-\d*)*$/.test(req.headers.range)) {
        upstreamHeaders.Range = req.headers.range;
      }
      const { response: upstreamRes } = await fetchWithSafeValidatedRedirects(upstreamUrl, {
        method: req.method === "HEAD" ? "HEAD" : "GET",
        headers: upstreamHeaders,
        signal: controller.signal,
        validateHost: isAllowedDriveVideoHost,
        maxHops: DRIVE_VIDEO_MAX_REDIRECTS
      });
      if (!upstreamRes.ok && upstreamRes.status !== 206) {
        res.status(upstreamRes.status).end();
        return;
      }
      const upstreamType = upstreamRes.headers.get("content-type") || "video/mp4";
      if (!upstreamType.toLowerCase().includes("video") && !upstreamType.toLowerCase().includes("octet-stream")) {
        res.status(502).json({ error: "Ngu\u1ED3n video kh\xF4ng tr\u1EA3 v\u1EC1 lu\u1ED3ng MP4 h\u1EE3p l\u1EC7." });
        return;
      }
      res.status(upstreamRes.status);
      res.setHeader("Content-Type", upstreamType.includes("video") ? upstreamType : "video/mp4");
      res.setHeader("Content-Disposition", "inline");
      res.setHeader("Accept-Ranges", upstreamRes.headers.get("accept-ranges") || "bytes");
      res.setHeader("Cache-Control", "public, max-age=3600");
      const contentLength = upstreamRes.headers.get("content-length");
      if (contentLength) res.setHeader("Content-Length", contentLength);
      const contentRange = upstreamRes.headers.get("content-range");
      if (contentRange) res.setHeader("Content-Range", contentRange);
      if (req.method === "HEAD" || !upstreamRes.body) {
        res.end();
        return;
      }
      const nodeStream = Readable.fromWeb(upstreamRes.body);
      nodeStream.on("error", () => {
        if (!res.headersSent) {
          res.status(502).end();
        } else {
          res.end();
        }
      });
      nodeStream.pipe(res);
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      if (!res.headersSent) {
        res.status(502).json({ error: "Kh\xF4ng th\u1EC3 truy\u1EC1n ph\xE1t video l\xFAc n\xE0y." });
      } else {
        res.end();
      }
    }
  });
  app.get("/api/media/photos-video", async (req, res) => {
    const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: "URL Google Photos kh\xF4ng h\u1EE3p l\u1EC7." });
      return;
    }
    if (!isAllowedGooglePhotosPageHost(parsed.hostname)) {
      res.status(403).json({
        error: "Ch\u1EC9 h\u1ED7 tr\u1EE3 li\xEAn k\u1EBFt chia s\u1EBB c\xF4ng khai t\u1EEB Google Photos."
      });
      return;
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SECURITY_LIMITS.PHOTOS_TIMEOUT_MS);
    res.on("close", () => {
      clearTimeout(timeoutId);
      if (!res.writableEnded) controller.abort();
    });
    try {
      const { response: pageRes, finalUrl } = await fetchWithSafeValidatedRedirects(parsed.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        },
        signal: controller.signal,
        validateHost: (host) => isAllowedGooglePhotosPageHost(host) || host.toLowerCase() === "accounts.google.com",
        maxHops: 5
      });
      if (finalUrl.includes("accounts.google.com") || pageRes.url.includes("accounts.google.com")) {
        clearTimeout(timeoutId);
        res.status(403).json({ error: "Li\xEAn k\u1EBFt Google Photos y\xEAu c\u1EA7u \u0111\u0103ng nh\u1EADp." });
        return;
      }
      const htmlBuffer = await readResponseBufferWithLimit(pageRes, PHOTOS_HTML_MAX_BYTES);
      const html = htmlBuffer.toString("utf8");
      const videoMatch = html.match(/https:\/\/video-downloads\.googleusercontent\.com\/[^"'\s\\<>]+/i) || html.match(/https:\/\/lh3\.googleusercontent\.com\/[^"'\s\\<>]+=m(?:37|22|18)\b/i) || html.match(/https:\/\/[^"'\s\\<>]+\.googlevideo\.com\/[^"'\s\\<>]+/i);
      if (!videoMatch?.[0]) {
        clearTimeout(timeoutId);
        res.status(404).json({ error: "Kh\xF4ng t\xECm th\u1EA5y lu\u1ED3ng MP4 c\xF4ng khai trong li\xEAn k\u1EBFt Google Photos n\xE0y." });
        return;
      }
      const streamUrl = videoMatch[0].replace(/\\u003d/g, "=").replace(/\\u0026/g, "&");
      const streamParsed = await assertSafePublicHttpsUrl(streamUrl);
      if (!isAllowedExtractedStreamHost(streamParsed.hostname)) {
        clearTimeout(timeoutId);
        res.status(403).json({ error: "URL lu\u1ED3ng video kh\xF4ng thu\u1ED9c t\xEAn mi\u1EC1n ph\xE1t h\u1EE3p l\u1EC7." });
        return;
      }
      const upstreamHeaders = {
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioVideoStream/1.0)"
      };
      if (typeof req.headers.range === "string" && /^bytes=\d*-\d*(,\s*\d*-\d*)*$/.test(req.headers.range)) {
        upstreamHeaders.Range = req.headers.range;
      }
      const { response: upstreamRes } = await fetchWithSafeValidatedRedirects(streamParsed.toString(), {
        method: req.method === "HEAD" ? "HEAD" : "GET",
        headers: upstreamHeaders,
        signal: controller.signal,
        validateHost: isAllowedExtractedStreamHost,
        maxHops: 4
      });
      clearTimeout(timeoutId);
      if (!upstreamRes.ok && upstreamRes.status !== 206) {
        res.status(upstreamRes.status).end();
        return;
      }
      res.status(upstreamRes.status);
      res.setHeader("Content-Type", upstreamRes.headers.get("content-type") || "video/mp4");
      res.setHeader("Content-Disposition", "inline");
      res.setHeader("Accept-Ranges", upstreamRes.headers.get("accept-ranges") || "bytes");
      res.setHeader("Cache-Control", "public, max-age=1800");
      const contentLength = upstreamRes.headers.get("content-length");
      if (contentLength) res.setHeader("Content-Length", contentLength);
      const contentRange = upstreamRes.headers.get("content-range");
      if (contentRange) res.setHeader("Content-Range", contentRange);
      if (req.method === "HEAD" || !upstreamRes.body) {
        res.end();
        return;
      }
      const nodeStream = Readable.fromWeb(upstreamRes.body);
      nodeStream.on("error", () => {
        if (!res.headersSent) res.status(502).end();
        else res.end();
      });
      nodeStream.pipe(res);
    } catch (err) {
      clearTimeout(timeoutId);
      if (err?.name === "AbortError") return;
      if (!res.headersSent) {
        res.status(502).json({ error: "Kh\xF4ng th\u1EC3 t\u1EA3i video t\u1EEB Google Photos l\xFAc n\xE0y." });
      } else {
        res.end();
      }
    }
  });
  app.post("/api/tts", requireAllowedOrigin, aiRateLimit, aiDailyQuota, async (req, res) => {
    try {
      const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      const lang = req.body?.lang === "en" ? "en" : "vi";
      if (!rawText) {
        res.status(400).json({ error: "Thi\u1EBFu n\u1ED9i dung v\u0103n b\u1EA3n c\u1EA7n \u0111\u1ECDc.", fallback: true });
        return;
      }
      if (rawText.length > SECURITY_LIMITS.TTS_MAX_TEXT_CHARS) {
        res.status(400).json({
          error: `N\u1ED9i dung \u0111\u1ECDc t\u1ED1i \u0111a ${SECURITY_LIMITS.TTS_MAX_TEXT_CHARS} k\xFD t\u1EF1.`,
          fallback: true
        });
        return;
      }
      const text = rawText;
      const ai = getGeminiClient();
      if (!ai) {
        res.json({
          error: "GEMINI_API_KEY ch\u01B0a \u0111\u01B0\u1EE3c c\u1EA5u h\xECnh. \u0110ang d\xF9ng gi\u1ECDng \u0111\u1ECDc tr\xECnh duy\u1EC7t d\u1EF1 ph\xF2ng.",
          fallback: true
        });
        return;
      }
      if (isModelInCooldown(TTS_MODEL)) {
        res.json({
          fallback: true,
          quotaExhausted: true,
          retryAfterSec: getRemainingCooldownSec([TTS_MODEL]),
          error: "Gemini TTS \u0111ang t\u1EA1m ngh\u1EC9 theo gi\u1EDBi h\u1EA1n l\u01B0\u1EE3t mi\u1EC5n ph\xED, \u0111ang d\xF9ng gi\u1ECDng \u0111\u1ECDc tr\xECnh duy\u1EC7t."
        });
        return;
      }
      const speechStyle = lang === "en" ? "Bright, cheerful, natural 10-year-old boy voice with clear, friendly youthful articulation." : "Bright, cheerful, natural 10-year-old Vietnamese boy voice (tr\u1EBB em nam 10 tu\u1ED5i), authentic Southern Vietnamese (Mi\u1EC1n Nam Vi\u1EC7t Nam, S\xE0i G\xF2n) accent, clear articulation, warm and lively youthful tone.";
      if (!geminiGate.tryAcquire()) {
        res.json({
          fallback: true,
          error: "H\u1EC7 th\u1ED1ng AI \u0111ang b\u1EADn, \u0111ang d\xF9ng gi\u1ECDng \u0111\u1ECDc tr\xECnh duy\u1EC7t d\u1EF1 ph\xF2ng."
        });
        return;
      }
      let response;
      try {
        response = await withTimeout(
          ai.models.generateContent({
            model: TTS_MODEL,
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style: speechStyle
                    }
                  }
                ]
              }
            ],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Puck" }
                }
              }
            }
          }),
          SECURITY_LIMITS.GEMINI_TIMEOUT_MS,
          "Gemini TTS"
        );
      } finally {
        geminiGate.release();
      }
      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || "audio/wav";
      if (!base64Audio) {
        res.json({ error: "Kh\xF4ng nh\u1EADn \u0111\u01B0\u1EE3c d\u1EEF li\u1EC7u \xE2m thanh t\u1EEB Gemini TTS.", fallback: true });
        return;
      }
      res.json({
        audioBase64: base64Audio,
        mimeType,
        voiceName: "Puck",
        gender: "male",
        lang
      });
    } catch (err) {
      const { isQuota, cooldownMs, message } = parseQuotaError(err);
      if (isQuota) {
        markModelQuotaCooldown(TTS_MODEL, cooldownMs, message);
        res.json({
          fallback: true,
          quotaExhausted: true,
          retryAfterSec: Math.ceil(cooldownMs / 1e3),
          error: "\u0110\xE3 ch\u1EA1m gi\u1EDBi h\u1EA1n l\u01B0\u1EE3t TTS mi\u1EC5n ph\xED, \u0111ang chuy\u1EC3n sang gi\u1ECDng \u0111\u1ECDc tr\xECnh duy\u1EC7t."
        });
        return;
      }
      console.warn("[TTS Fallback]", message.slice(0, 200));
      res.json({
        error: "Kh\xF4ng th\u1EC3 t\u1EA1o gi\u1ECDng \u0111\u1ECDc AI l\xFAc n\xE0y, \u0111ang d\xF9ng gi\u1ECDng \u0111\u1ECDc tr\xECnh duy\u1EC7t d\u1EF1 ph\xF2ng.",
        fallback: true
      });
    }
  });
  app.post("/api/assistant/translate", requireAllowedOrigin, aiRateLimit, aiDailyQuota, async (req, res) => {
    const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const targetLang = req.body?.targetLang === "en" ? "en" : "vi";
    if (!rawText) {
      res.status(400).json({ error: "Missing text" });
      return;
    }
    if (rawText.length > SECURITY_LIMITS.TRANSLATE_MAX_TEXT_CHARS) {
      res.status(400).json({
        error: `Text exceeds maximum ${SECURITY_LIMITS.TRANSLATE_MAX_TEXT_CHARS} characters.`
      });
      return;
    }
    const text = rawText;
    const cached = getCachedTranslation(targetLang, text);
    if (cached) {
      res.json({ translatedText: cached, cached: true });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.json({ translatedText: text, fallback: true });
      return;
    }
    const availableModels = TEXT_TRANSLATION_MODELS.filter((m) => !isModelInCooldown(m));
    if (availableModels.length === 0) {
      res.json({
        translatedText: text,
        fallback: true,
        quotaExhausted: true,
        retryAfterSec: getRemainingCooldownSec(TEXT_TRANSLATION_MODELS)
      });
      return;
    }
    const instruction = targetLang === "en" ? "Translate the provided Vietnamese customer experience portfolio Q&A content accurately into clear, natural, professional English. Preserve every fact, number, company name, year, metric, and person name (Nguy\u1EC5n H\xF9ng Th\xE1i, Tr\xED Nh\xE2n) without adding or altering any information. Return only the translated text." : "D\u1ECBch ch\xEDnh x\xE1c n\u1ED9i dung sang ti\u1EBFng Vi\u1EC7t t\u1EF1 nhi\xEAn, gi\u1EEF nguy\xEAn 100% s\u1ED1 li\u1EC7u, t\xEAn ri\xEAng v\xE0 th\xF4ng tin g\u1ED1c. Ch\u1EC9 tr\u1EA3 v\u1EC1 v\u0103n b\u1EA3n \u0111\xE3 d\u1ECBch.";
    if (!geminiGate.tryAcquire()) {
      res.json({ translatedText: text, fallback: true });
      return;
    }
    let lastQuotaRetrySec = 0;
    try {
      for (const model of availableModels) {
        try {
          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: text,
              config: {
                systemInstruction: instruction
              }
            }),
            SECURITY_LIMITS.GEMINI_TIMEOUT_MS,
            "Gemini Translate"
          );
          const translatedText = response.text?.trim() || text;
          if (translatedText !== text) {
            setCachedTranslation(targetLang, text, translatedText);
          }
          res.json({ translatedText, model });
          return;
        } catch (err) {
          const { isQuota, cooldownMs, message } = parseQuotaError(err);
          if (isQuota) {
            markModelQuotaCooldown(model, cooldownMs, message);
            lastQuotaRetrySec = Math.ceil(cooldownMs / 1e3);
            continue;
          }
          console.warn("[Assistant Translate Fallback]", message);
          break;
        }
      }
    } finally {
      geminiGate.release();
    }
    res.json({
      translatedText: text,
      fallback: true,
      quotaExhausted: lastQuotaRetrySec > 0,
      retryAfterSec: lastQuotaRetrySec || getRemainingCooldownSec(TEXT_TRANSLATION_MODELS)
    });
  });
  app.post("/api/translate-batch", requireAllowedOrigin, aiRateLimit, aiDailyQuota, async (req, res) => {
    const validatedBatch = validateBatchTextsInput(req.body?.texts);
    if (!validatedBatch.ok) {
      res.status(400).json({ error: validatedBatch.error });
      return;
    }
    const texts = validatedBatch.texts;
    const targetLang = req.body?.targetLang === "en" ? "en" : "vi";
    if (texts.length === 0) {
      res.json({ translations: [] });
      return;
    }
    const uncachedUnique = [];
    const uncachedSet = /* @__PURE__ */ new Set();
    for (const item of texts) {
      if (!getCachedTranslation(targetLang, item) && !uncachedSet.has(item)) {
        uncachedSet.add(item);
        uncachedUnique.push(item);
      }
    }
    if (uncachedUnique.length === 0) {
      res.json({
        translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
        cached: true
      });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
        fallback: true
      });
      return;
    }
    const availableModels = TEXT_TRANSLATION_MODELS.filter((m) => !isModelInCooldown(m));
    if (availableModels.length === 0) {
      res.json({
        translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
        fallback: true,
        quotaExhausted: true,
        retryAfterSec: getRemainingCooldownSec(TEXT_TRANSLATION_MODELS)
      });
      return;
    }
    const instruction = targetLang === "en" ? "You are translating an executive Customer Experience (CX) & Digital Transformation Portfolio website from Vietnamese to natural, concise, executive English. Input is a JSON array of strings. Return a JSON array of strings of the EXACT same length and order. CRITICAL RULES: Keep proper names unchanged (Nguy\u1EC5n H\xF9ng Th\xE1i, Tr\xED Nh\xE2n, MobiFone, Shopee, Garena, Prudential Vietnam, MoMo, ShopeePay, Finviet, Power Service, etc.), preserve all numbers, years, percentages, currency, project codes (1.1, 8.1, Q01), and industry acronyms (CX, CSKH -> Customer Service/CS, SLA, KPI, OKR, CRM, SOP, RPA, BPO, BI, COPC, TQA, VoC, CJM, AI). Match concise button/label lengths cleanly. Return ONLY valid JSON array of strings." : "D\u1ECBch m\u1EA3ng JSON chu\u1ED7i \u0111\u1EA7u v\xE0o sang ti\u1EBFng Vi\u1EC7t t\u1EF1 nhi\xEAn, gi\u1EEF nguy\xEAn s\u1ED1 l\u01B0\u1EE3ng ph\u1EA7n t\u1EED, th\u1EE9 t\u1EF1, t\xEAn ri\xEAng v\xE0 s\u1ED1 li\u1EC7u. Ch\u1EC9 tr\u1EA3 v\u1EC1 m\u1EA3ng JSON c\xE1c chu\u1ED7i.";
    if (!geminiGate.tryAcquire()) {
      res.json({
        translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
        fallback: true
      });
      return;
    }
    let lastQuotaRetrySec = 0;
    try {
      for (const model of availableModels) {
        try {
          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: JSON.stringify(uncachedUnique),
              config: {
                systemInstruction: instruction,
                responseMimeType: "application/json"
              }
            }),
            SECURITY_LIMITS.GEMINI_TIMEOUT_MS,
            "Gemini Translate Batch"
          );
          const rawOutput = response.text?.trim() || "";
          let parsed = null;
          try {
            parsed = JSON.parse(rawOutput);
          } catch {
            const match = rawOutput.match(/\[[\s\S]*\]/);
            if (match) {
              parsed = JSON.parse(match[0]);
            }
          }
          if (Array.isArray(parsed) && parsed.length === uncachedUnique.length) {
            uncachedUnique.forEach((src, idx) => {
              const val = parsed[idx];
              if (typeof val === "string" && val.trim().length > 0) {
                setCachedTranslation(targetLang, src, val.trim());
              }
            });
            res.json({
              translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
              model
            });
            return;
          }
        } catch (err) {
          const { isQuota, cooldownMs, message } = parseQuotaError(err);
          if (isQuota) {
            markModelQuotaCooldown(model, cooldownMs, message);
            lastQuotaRetrySec = Math.ceil(cooldownMs / 1e3);
            continue;
          }
          console.warn("[Translate Batch Fallback]", message);
          break;
        }
      }
    } finally {
      geminiGate.release();
    }
    res.json({
      translations: texts.map((item) => getCachedTranslation(targetLang, item) || item),
      fallback: true,
      quotaExhausted: lastQuotaRetrySec > 0,
      retryAfterSec: lastQuotaRetrySec || getRemainingCooldownSec(TEXT_TRANSLATION_MODELS)
    });
  });
  app.post("/api/assistant/chat", requireAllowedOrigin, aiRateLimit, aiDailyQuota, async (req, res) => {
    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const language = req.body?.language === "en" ? "en" : "vi";
    const rawHistory = req.body?.history;
    if (!rawMessage) {
      res.status(400).json({ error: "Vui l\xF2ng nh\u1EADp n\u1ED9i dung c\xE2u h\u1ECFi." });
      return;
    }
    const message = rawMessage.slice(0, SECURITY_LIMITS.CHAT_MAX_MESSAGE_CHARS);
    const localFallback = findVerifiedFallbackAnswer(message, language);
    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        reply: localFallback.reply,
        matchedTitle: localFallback.matchedTitle,
        source: "fallback",
        fallback: true
      });
      return;
    }
    const availableModels = ASSISTANT_CHAT_MODELS.filter((m) => !isModelInCooldown(m));
    if (availableModels.length === 0) {
      res.json({
        reply: localFallback.reply,
        matchedTitle: localFallback.matchedTitle,
        source: "fallback",
        fallback: true,
        quotaExhausted: true,
        retryAfterSec: getRemainingCooldownSec(ASSISTANT_CHAT_MODELS)
      });
      return;
    }
    const normalizedHistory = sanitizeChatHistory(rawHistory, message);
    const systemInstruction = buildTriNhanSystemPrompt(language);
    if (!geminiGate.tryAcquire()) {
      res.json({
        reply: localFallback.reply,
        matchedTitle: localFallback.matchedTitle,
        source: "fallback",
        fallback: true
      });
      return;
    }
    let lastQuotaRetrySec = 0;
    try {
      for (const model of availableModels) {
        try {
          const response = await withTimeout(
            ai.models.generateContent({
              model,
              contents: normalizedHistory,
              config: {
                systemInstruction
              }
            }),
            SECURITY_LIMITS.GEMINI_TIMEOUT_MS,
            "Gemini Chat"
          );
          const reply = response.text?.trim();
          if (reply) {
            res.json({
              reply,
              matchedTitle: localFallback.matchedTitle,
              source: "gemini",
              model,
              fallback: false
            });
            return;
          }
        } catch (err) {
          const { isQuota, cooldownMs, message: errMsg } = parseQuotaError(err);
          if (isQuota) {
            markModelQuotaCooldown(model, cooldownMs, errMsg);
            lastQuotaRetrySec = Math.ceil(cooldownMs / 1e3);
            continue;
          }
          console.warn("[Assistant Chat Fallback]", errMsg);
          break;
        }
      }
    } finally {
      geminiGate.release();
    }
    res.json({
      reply: localFallback.reply,
      matchedTitle: localFallback.matchedTitle,
      source: "fallback",
      fallback: true,
      quotaExhausted: lastQuotaRetrySec > 0,
      retryAfterSec: lastQuotaRetrySec || getRemainingCooldownSec(ASSISTANT_CHAT_MODELS)
    });
  });
  app.use("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
