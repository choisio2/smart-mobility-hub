/** 제휴 충전소만 추가하는 스크립트. seed.js와 달리 기존 예약·찜·제휴 데이터를 지우지 않고, 없는 것만 넣는다. */
import mongoose from "mongoose";
import { connectDb } from "../src/config/db.js";
import { PARTNER_STATIONS } from "../src/data/partnerStations.js";
import PartnerStation from "../src/models/PartnerStation.js";

await connectDb();

// $setOnInsert: 이미 있는 statId는 건드리지 않으므로 여러 번 실행해도 결과가 같다
const result = await PartnerStation.bulkWrite(
  PARTNER_STATIONS.map((station) => ({
    updateOne: {
      filter: { statId: station.statId },
      update: { $setOnInsert: { openHour: 9, closeHour: 22, ...station } },
      upsert: true,
    },
  })),
);
const total = await PartnerStation.countDocuments();
console.log(`[addPartners] 새로 추가 ${result.upsertedCount}곳, 전체 ${total}곳`);
await mongoose.disconnect();
