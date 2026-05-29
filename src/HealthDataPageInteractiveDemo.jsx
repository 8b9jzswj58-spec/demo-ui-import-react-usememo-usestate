import React, { useMemo, useState } from "react";

const DATA = {
  goals: {
    fatLoss: { label: "减脂", short: "减脂", core: ["weightTrend", "waist"], observe: ["calorieDeficit", "rhr"] },
    muscle: { label: "增肌", short: "增肌", core: ["musclePower", "bodyCircumference"], observe: ["hrv", "sleepHrv"] },
    running: { label: "跑步", short: "跑步", core: ["runningAbility", "pb"], observe: ["sportStatus", "lactateThresholdHr"] },
    wellness: { label: "健康", short: "健康", core: ["rhrTrend", "hrvTrend"], observe: ["sleepHrv", "spo2"] }
  },
  labels: {
    weightTrend: "体重",
    waist: "腰围",
    bodyFat: "体脂率",
    bmi: "BMI",
    calorieDeficit: "热量缺口",
    rhr: "静息心率",
    hrv: "HRV",
    menstrualCycle: "经期记录",
    nutritionMacro: "营养素",
    water: "饮水量",
    activityBurn: "活动消耗",
    musclePower: "肌肉能力",
    bodyWeight: "体重",
    bodyCircumference: "围度",
    sleepHrv: "睡眠 HRV",
    trainingLoad: "训练负荷",
    sleepDuration: "睡眠时长",
    runningAbility: "跑步能力",
    pb: "PB",
    vo2: "最大摄氧量",
    sportStatus: "运动状态",
    lactateThresholdHr: "乳酸阈心率",
    maxHr: "最大心率",
    rhrTrend: "静息心率",
    hrvTrend: "HRV",
    stress: "压力",
    spo2: "血氧",
    realTimeHr: "实时心率"
  },
  custom: {
    fatLoss: ["weightTrend", "bodyFat", "waist", "bmi", "calorieDeficit", "rhr", "hrv", "menstrualCycle", "nutritionMacro", "water", "activityBurn"],
    muscle: ["musclePower", "bodyWeight", "bodyCircumference", "hrv", "sleepHrv", "trainingLoad", "nutritionMacro", "sleepDuration"],
    running: ["runningAbility", "pb", "vo2", "sportStatus", "lactateThresholdHr", "rhr", "hrv", "maxHr", "trainingLoad"],
    wellness: ["rhrTrend", "hrvTrend", "stress", "sleepHrv", "spo2", "realTimeHr", "sleepDuration"]
  },
  behavior: {
    diet: [
      { id: "good", label: "稳定", title: "饮食稳定", tag: "稳定", score: 88 },
      { id: "lowProtein", label: "蛋白少", title: "蛋白质偏少", tag: "蛋白少", score: 62 },
      { id: "highEnergy", label: "波动大", title: "饮食波动较大", tag: "波动大", score: 55 }
    ],
    training: [
      { id: "balanced", label: "适中", title: "训练适中", tag: "适中", score: 84 },
      { id: "lowActivity", label: "偏少", title: "活动偏少", tag: "偏少", score: 58 },
      { id: "highLoad", label: "负荷高", title: "训练负荷偏高", tag: "负荷高", score: 64 }
    ],
    sleep: [
      { id: "good", label: "充足", title: "睡眠充足", tag: "充足", score: 86 },
      { id: "short", label: "不足", title: "睡眠不足", tag: "不足", score: 52 },
      { id: "fragmented", label: "不稳", title: "睡眠不稳定", tag: "不稳", score: 59 }
    ]
  }
};

const sx = {
  app: { minHeight: "100vh", background: "#f1f5f9", color: "#111827", padding: 16, fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" },
  shell: { display: "grid", gridTemplateColumns: "minmax(320px, 430px) minmax(280px, 1fr)", gap: 24, maxWidth: 1040, margin: "0 auto" },
  phone: { maxWidth: 430, width: "100%", margin: "0 auto", borderRadius: 40, background: "#111827", padding: 12, boxShadow: "0 24px 60px rgba(15,23,42,0.25)" },
  screen: { borderRadius: 32, overflow: "hidden", background: "#f8fafc" },
  card: { borderRadius: 22, background: "#fff", border: "1px solid #e8eef6", padding: 16, boxShadow: "0 1px 2px rgba(15,23,42,0.05)" },
  tile: { borderRadius: 16, background: "#f8fafc", border: "1px solid #e8eef6", padding: 12 },
  chip: { border: "1px solid #dbe3ef", borderRadius: 999, background: "#fff", color: "#475569", padding: "7px 12px", fontSize: 12, fontWeight: 800, cursor: "pointer" },
  activeChip: { border: 0, borderRadius: 999, background: "#111827", color: "#fff", padding: "7px 12px", fontSize: 12, fontWeight: 800, cursor: "pointer" }
};

function getBehavior(type, id) {
  return DATA.behavior[type].find((item) => item.id === id) || DATA.behavior[type][0];
}

function getTone(score) {
  if (score >= 80) return { bg: "#ecfdf5", fg: "#059669", bd: "#bbf7d0" };
  if (score >= 60) return { bg: "#fffbeb", fg: "#d97706", bd: "#fde68a" };
  return { bg: "#fff1f2", fg: "#e11d48", bd: "#fecdd3" };
}

function metricActionText(id, status) {
  const actions = {
    weightTrend: `今天${status.replace("今日 ", "")}，先不用紧张。保持正常吃饭和活动，连续观察 3-7 天再判断。`,
    waist: "继续保持当前饮食和活动节奏，每周固定时间量一次腰围。",
    bodyFat: "体脂看 30 天趋势更可靠，建议每周同一时间记录一次。",
    bmi: "BMI 作为长期参考即可，短期不需要因为单次变化调整计划。",
    calorieDeficit: "今天先保持正常饮食和轻活动，不需要极端少吃或额外加练。",
    rhr: "如果静息心率连续偏高，今天训练强度降低一级，优先补睡眠。",
    hrv: "如果 HRV 连续偏低，今天减少高强度训练，改成轻松活动或休息。",
    musclePower: "优先保证蛋白和睡眠，再看力量表现是否连续 2-4 周提升。",
    bodyWeight: "体重变化要结合围度和力量看，今天先保持计划，不用临时加餐或少吃。",
    bodyCircumference: "围度建议每周固定部位记录一次，连续增长或下降才有判断价值。",
    runningAbility: "今天状态不稳时不建议冲强度，先做轻松跑或恢复训练。",
    pb: "PB 适合状态好时尝试；睡眠或恢复不足时不要硬冲。",
    rhrTrend: "如果静息心率持续高于基线，优先减少训练压力并补睡眠。",
    hrvTrend: "HRV 连续下降时，先降低训练强度，观察 2-3 天恢复情况。"
  };
  return actions[id] || "先看当前最新值，变化只作为辅助参考；连续几天同方向变化后再调整计划。";
}

function metricData(id, role, state) {
  const sleepRisk = state.sleep.id !== "good";
  const loadRisk = state.training.id === "highLoad";
  const lowActivity = state.training.id === "lowActivity";
  const proteinRisk = state.diet.id === "lowProtein";
  const energyRisk = state.diet.id === "highEnergy";
  const stable = !sleepRisk && !loadRisk && !lowActivity && !proteinRisk && !energyRisk;
  const map = {
    weightTrend: ["67.4", "kg", sleepRisk || loadRisk ? "今日 +0.4kg" : "今日 -0.2kg", "体重优先看当前值，单日涨跌只作为辅助说明，真正判断结果要看 7-30 天趋势。"],
    waist: [energyRisk || lowActivity ? "74.0" : "72.6", "cm", energyRisk || lowActivity ? "近30天持平" : "近30天 -1.2cm", "腰围可以帮助判断体型变化，比单日体重更稳定。"],
    bodyFat: ["21.8", "%", "近30天 -0.4%", "体脂适合看长期趋势，短期受测量误差影响。"],
    bmi: ["23.1", "kg/m2", "较上次持平", "BMI 更适合长期健康参考，不适合判断今日行为。"],
    calorieDeficit: [energyRisk ? "不稳定" : lowActivity ? "偏小" : "-320", "kcal", energyRisk ? "今日波动大" : lowActivity ? "较计划偏小" : "今日较稳定", "热量缺口是吃和练的合成指标，可用于减脂观测。"],
    rhr: [sleepRisk || loadRisk ? "68" : "62", "次/分", sleepRisk || loadRisk ? "较基线 +5" : "较基线持平", "静息心率可辅助判断恢复压力。"],
    hrv: [sleepRisk ? "42" : "56", "ms", sleepRisk ? "较基线 -8%" : "较基线稳定", "HRV 可辅助观察恢复状态。"],
    menstrualCycle: ["黄体期", "", "记录中", "经期阶段可能影响体重水分、疲劳和训练状态。"],
    nutritionMacro: [proteinRisk ? "蛋白少" : energyRisk ? "脂肪偏高" : "均衡", "", proteinRisk || energyRisk ? "今日需调整" : "今日稳定", "营养素已在吃的行为卡中展示，可自定义添加。"],
    water: [state.diet.id === "good" ? "1.9" : "1.2", "L", state.diet.id === "good" ? "接近目标" : "较目标偏少", "饮水量已在吃的行为卡中展示，可自定义添加。"],
    activityBurn: [lowActivity ? "270" : loadRisk ? "1030" : "580", "kcal", lowActivity ? "今日偏低" : loadRisk ? "今日偏高" : "今日稳定", "活动消耗已在练的行为卡中展示，可自定义添加。"],
    musclePower: [lowActivity ? "不足" : loadRisk && sleepRisk ? "持平" : "+5%", "", lowActivity ? "近4周刺激不够" : loadRisk && sleepRisk ? "近4周恢复受限" : "近4周提升", "肌肉能力用于判断增肌训练效果。"],
    bodyWeight: [proteinRisk ? "67.4" : "68.1", "kg", proteinRisk ? "近30天持平" : "近30天 +0.5kg", "增肌期体重需要结合围度和肌肉能力一起看。"],
    bodyCircumference: [loadRisk && sleepRisk ? "波动" : "+0.8", "cm", loadRisk && sleepRisk ? "近30天波动" : "上臂近30天 +0.8cm", "围度可辅助判断体型变化。"],
    sleepHrv: [sleepRisk ? "39" : "58", "ms", sleepRisk ? "较基线偏低" : "较基线稳定", "睡眠 HRV 更适合观察夜间恢复。"],
    trainingLoad: [loadRisk ? "偏高" : lowActivity ? "偏低" : "适中", "", loadRisk ? "今日需恢复" : lowActivity ? "今日刺激不足" : "今日匹配恢复", "训练负荷已在练的行为卡中展示，可自定义添加。"],
    sleepDuration: [sleepRisk ? "5h24m" : "7h42m", "", sleepRisk ? "较目标少约1h30m" : "达到目标区间", "睡眠时长已在睡的行为卡中展示，可自定义添加。"],
    runningAbility: [sleepRisk || loadRisk ? "波动" : "提升", "", sleepRisk || loadRisk ? "本周状态不稳" : "本周趋势向好", "跑步能力用于判断有氧效率和阈值能力变化。"],
    pb: ["24:36", "5km", stable ? "近期可尝试突破" : "当前不建议硬冲", "PB 适合作为表现参考，但不应用状态不稳时的单次表现判断能力。"],
    vo2: ["48.2", "ml/kg/min", "近30天缓慢提升", "最大摄氧量更适合看长期趋势。"],
    sportStatus: [loadRisk ? "疲劳" : lowActivity ? "不足" : "良好", "", loadRisk ? "今日需恢复" : lowActivity ? "今日需补量" : "今日可训练", "运动状态可辅助安排当天训练强度。"],
    lactateThresholdHr: ["168", "次/分", "近30天稳定", "乳酸阈心率适合配合乳酸阈配速判断跑步能力。"],
    maxHr: ["188", "次/分", "个人参考值", "最大心率更多用于训练区间设置。"],
    rhrTrend: [sleepRisk || loadRisk ? "68" : "62", "次/分", sleepRisk || loadRisk ? "较基线 +5" : "较基线稳定", "静息心率趋势可用于观察身体压力。"],
    hrvTrend: [sleepRisk ? "42" : "56", "ms", sleepRisk ? "近7天下降" : "近7天稳定", "HRV 趋势可辅助判断恢复状态。"],
    stress: [sleepRisk ? "偏高" : "中等", "", sleepRisk ? "今日高于平时" : "今日可控", "压力可辅助解释睡眠和恢复波动。"],
    spo2: ["97", "%", "今日正常", "血氧稳定时不需要强行归因。"],
    realTimeHr: [sleepRisk || loadRisk ? "92" : "78", "次/分", sleepRisk || loadRisk ? "当前略高" : "当前正常", "实时心率适合即时观察，不适合单独判断长期状态。"]
  };
  const value = map[id] || ["--", "", "暂无变化", "暂无足够数据。"];
  return { id, role, title: DATA.labels[id] || id, value: value[0], unit: value[1], status: value[2], impact: value[3], advice: role === "core" ? metricActionText(id, value[2]) : "" };
}

function todayStatus(diet, training, sleep) {
  const actions = [];
  let title = "今日状态：整体稳定，可以按计划进行";
  if (sleep.id !== "good") {
    title = "今日状态：恢复不足，先别继续加压";
    actions.push("今晚提前 30 分钟上床，优先把睡眠补回来");
  }
  if (training.id === "highLoad") {
    title = "今日状态：训练负荷偏高，优先恢复";
    actions.push("今天不做高强度训练，改成轻松走路或拉伸");
  }
  if (training.id === "lowActivity") {
    title = "今日状态：活动偏少，需要补一点轻活动";
    actions.push("饭后走 10-15 分钟，把久坐打断");
  }
  if (diet.id === "lowProtein") actions.push("下一餐加一份优质蛋白，比如鸡蛋、鱼、瘦肉或豆制品");
  if (diet.id === "highEnergy") {
    title = "今日状态：饮食波动偏大，下一餐回到正常节奏";
    actions.push("下一餐正常吃，不需要极端少吃，少油少甜即可");
  }
  if (actions.length === 0) actions.push("保持今天的吃练睡节奏，继续看 7 天趋势");
  return { title, actions: actions.slice(0, 2) };
}

function behaviorDetail(type, item) {
  if (type === "diet") {
    const scoreMap = item.id === "good" ? ["18/20", "25/30", "32/35", "13/15"] : item.id === "highEnergy" ? ["8/20", "17/30", "20/35", "10/15"] : ["16/20", "10/30", "30/35", "10/15"];
    return {
      title: "吃得怎么样",
      headline: item.id === "good" ? "饮食节奏、蛋白和脂肪占比都比较稳定。" : item.id === "highEnergy" ? "主要问题是饮食波动偏大，且出现夜宵。" : "主要问题是蛋白质基础不足。",
      tiles: [
        ["饮食规律", item.id === "highEnergy" ? "2餐" : "3餐", item.id === "highEnergy" ? "夜宵：有，扣分" : "夜宵：无", scoreMap[0], "3餐"],
        ["蛋白基础", item.id === "good" ? "92g" : "54g", item.id === "lowProtein" ? "偏少" : "基本够", scoreMap[1], "≥80g"],
        ["脂肪占比", item.id === "highEnergy" ? "34%" : item.id === "good" ? "22%" : "30%", item.id === "highEnergy" ? "偏高" : "合理", scoreMap[2], "20-30%"],
        ["饮水", item.id === "good" ? "1.9L" : "1.4L", "今日", scoreMap[3], "≥1.8L"]
      ],
      action: item.id === "good"
        ? { text: "继续保持三餐规律和当前饮水量。", gain: "+2分" }
        : item.id === "highEnergy"
          ? { text: "今晚不加夜宵，下一餐回到正常三餐节奏。", gain: "+7分" }
          : { text: "下一餐加一份优质蛋白，比如鸡蛋、鱼、瘦肉或豆制品。", gain: "+8分" }
    };
  }
  if (type === "training") {
    const scoreMap = item.id === "balanced" ? ["25/30", "20/25", "27/30", "12/15"] : item.id === "lowActivity" ? ["13/30", "8/25", "25/30", "12/15"] : ["28/30", "20/25", "6/30", "10/15"];
    return {
      title: "练得怎么样",
      headline: item.id === "highLoad" ? "运动消耗高，但训练负荷偏高。" : item.id === "lowActivity" ? "活动消耗偏低，久坐时间偏长。" : "活动消耗和训练负荷比较稳定。",
      tiles: [
        ["日常活动消耗", item.id === "lowActivity" ? "210" : "420", "kcal", scoreMap[0], "≥350"],
        ["运动消耗", item.id === "highLoad" ? "610" : "220", "kcal", scoreMap[1], "150-400"],
        ["训练负荷", item.id === "highLoad" ? "偏高" : item.id === "lowActivity" ? "偏低" : "适中", "", scoreMap[2], "适中"],
        ["久坐", item.id === "lowActivity" ? "9.2h" : "5.4h", "", scoreMap[3], "≤7h"]
      ],
      action: item.id === "balanced"
        ? { text: "保持当前训练负荷，今天不额外加练。", gain: "+2分" }
        : item.id === "lowActivity"
          ? { text: "饭后走 10-15 分钟，把久坐打断一次。", gain: "+7分" }
          : { text: "今天不做高强度训练，改成 20 分钟轻松走或拉伸。", gain: "+6分" }
    };
  }
  const scoreMap = item.id === "good" ? ["28/30", "22/25", "24/25", "12/20"] : item.id === "fragmented" ? ["24/30", "13/25", "18/25", "4/20"] : ["10/30", "20/25", "14/25", "8/20"];
  return {
    title: "睡得怎么样",
    headline: item.id === "short" ? "主要问题是睡眠时长不足。" : item.id === "fragmented" ? "夜醒偏多，睡眠连续性不足。" : "睡眠时长和连续性较好。",
    tiles: [
      ["睡眠时长", item.id === "short" ? "5h24m" : "7h42m", "", scoreMap[0], "7-9h"],
      ["睡眠效率", item.id === "fragmented" ? "76%" : "82%", "", scoreMap[1], "≥85%"],
      ["深睡", item.id === "good" ? "1h28m" : "52m", "", scoreMap[2], "≥1h20m"],
      ["夜醒", item.id === "fragmented" ? "5次" : "2次", "", scoreMap[3], "≤1次"]
    ],
    action: item.id === "good"
      ? { text: "继续保持固定入睡时间。", gain: "+2分" }
      : item.id === "fragmented"
        ? { text: "睡前 30 分钟减少屏幕和咖啡因，降低夜醒概率。", gain: "+6分" }
        : { text: "今晚提前 30 分钟上床，先把睡眠时长补回来。", gain: "+8分" }
  };
}

function longTermData(state) {
  const sleepRisk = state.sleep.id !== "good";
  const loadRisk = state.training.id === "highLoad";
  const lowActivity = state.training.id === "lowActivity";
  const energyRisk = state.diet.id === "highEnergy";
  const confidenceValue = sleepRisk ? 66 : lowActivity ? 72 : loadRisk ? 78 : 88;
  const confidenceTag = confidenceValue >= 85 ? "高" : confidenceValue >= 70 ? "中" : "偏低";
  return {
    summary: {
      title: "长期健康 · 身体年龄",
      value: sleepRisk || loadRisk ? "34.6" : "32.8",
      unit: "岁",
      tag: sleepRisk || loadRisk ? "改善中" : "较稳定",
      updateInfo: "每 7 天更新一次",
      nextUpdate: "下次预计 3 天后更新",
      text: sleepRisk || loadRisk ? "近30天身体年龄略有下降，主要受睡眠规律和恢复稳定性影响。" : "近30天长期健康趋势稳定，体态、活动和恢复基础整体向好。",
      confidence: {
        value: confidenceValue,
        tag: confidenceTag,
        text: confidenceValue < 75 ? "当前部分长期数据不够完整，结果仅作趋势参考。" : "关键数据较完整，身体年龄评估可信度较高。",
        missing: confidenceValue < 75 ? ["连续体脂或围度记录", "近7天完整睡眠与HRV", "稳定的活动与训练记录"] : ["继续保持每周围度记录"]
      }
    },
    trend: [
      { label: "7周前", value: 36.1 }, { label: "6周前", value: 35.7 }, { label: "5周前", value: 35.4 }, { label: "4周前", value: 35.0 },
      { label: "3周前", value: 34.9 }, { label: "2周前", value: 34.8 }, { label: "上周", value: sleepRisk || loadRisk ? 34.7 : 33.0 }, { label: "本周", value: sleepRisk || loadRisk ? 34.6 : 32.8 }
    ],
    factors: [
      { name: "体型与代谢基础", weight: "30%", metrics: "体重、体脂、腰围、BMI", effect: energyRisk || lowActivity ? "+0.3岁" : "-0.8岁", good: "体重趋势稳定向目标靠近、体脂和腰围下降，BMI 保持在合理范围，会降低身体年龄。" },
      { name: "活动与运动基础", weight: "25%", metrics: "活动消耗、训练负荷、运动状态、最大摄氧量", effect: lowActivity ? "+0.7岁" : loadRisk ? "+0.2岁" : "-0.6岁", good: "日常活动消耗稳定、训练负荷不过高也不过低，最大摄氧量逐步提升，会改善身体年龄。" },
      { name: "睡眠规律", weight: "25%", metrics: "睡眠时长、深浅睡比例、清醒次数", effect: sleepRisk ? "+1.0岁" : "-0.5岁", good: "睡眠时长接近 7-9 小时、夜醒少、睡眠结构稳定，会帮助身体年龄下降。" },
      { name: "生理恢复", weight: "20%", metrics: "HRV、睡眠HRV、静息心率、血氧", effect: sleepRisk || loadRisk ? "+0.8岁" : "-0.4岁", good: "HRV 和睡眠 HRV 稳定，静息心率不持续升高，血氧保持正常，说明恢复基础更好。" }
    ],
    assets: [
      { title: "体型与代谢基础", status: energyRisk || lowActivity ? "观察" : "改善", ageImpact: energyRisk || lowActivity ? "+0.3岁" : "-0.8岁", text: energyRisk || lowActivity ? "体型变化放缓，重点看体重、体脂和围度趋势。" : "体型数据正在改善。", metrics: [{ name: "体重", value: energyRisk ? "+0.2kg" : "-0.8kg", sub: "较30天前" }, { name: "腰围", value: lowActivity ? "持平" : "-0.7cm", sub: "较30天前" }, { name: "体脂率", value: "-0.4%", sub: "较30天前" }, { name: "BMI", value: "23.1", sub: "长期参考" }] },
      { title: "活动与运动基础", status: lowActivity ? "拖累" : loadRisk ? "观察" : "改善", ageImpact: lowActivity ? "+0.7岁" : loadRisk ? "+0.2岁" : "-0.6岁", text: lowActivity ? "活动消耗偏低，运动基础稳定性不足。" : loadRisk ? "运动刺激足，但训练负荷偏高。" : "活动和运动能力较稳定。", metrics: [{ name: "活动消耗", value: lowActivity ? "270kcal" : "580kcal", sub: "日均" }, { name: "训练负荷", value: loadRisk ? "偏高" : lowActivity ? "偏低" : "适中", sub: "近7天" }, { name: "运动状态", value: loadRisk ? "疲劳" : lowActivity ? "不足" : "良好", sub: "近7天" }, { name: "最大摄氧量", value: "48.2", sub: "缓慢提升" }] },
      { title: "睡眠规律", status: sleepRisk ? "需关注" : "改善", ageImpact: sleepRisk ? "+1.0岁" : "-0.5岁", text: sleepRisk ? "睡眠时长和连续性影响恢复质量。" : "睡眠时长和结构比较稳定。", metrics: [{ name: "睡眠时长", value: sleepRisk ? "5h24m" : "7h42m", sub: "近7天均值" }, { name: "深浅睡比例", value: sleepRisk ? "偏浅" : "稳定", sub: "近7天" }, { name: "清醒次数", value: sleepRisk ? "2次/晚" : "1次/晚", sub: "近7天" }, { name: "睡眠不足", value: sleepRisk ? "2晚/周" : "0晚/周", sub: "需减少" }] },
      { title: "生理恢复", status: sleepRisk || loadRisk ? "需关注" : "稳定", ageImpact: sleepRisk || loadRisk ? "+0.8岁" : "-0.4岁", text: sleepRisk || loadRisk ? "恢复信号偏低，近期训练强度需要保守。" : "恢复信号稳定。", metrics: [{ name: "HRV", value: sleepRisk ? "低于基线8%" : "稳定", sub: "近7天" }, { name: "睡眠 HRV", value: sleepRisk ? "39ms" : "58ms", sub: "夜间恢复" }, { name: "静息心率", value: sleepRisk || loadRisk ? "+3 bpm" : "稳定", sub: "高于基线" }, { name: "血氧", value: "97%", sub: "正常" }] }
    ],
    dragSummary: sleepRisk || lowActivity || loadRisk ? (sleepRisk ? "当前主要拖累来自睡眠规律和生理恢复，先把睡眠时长与恢复稳定性拉回正常区间。" : lowActivity ? "当前主要拖累来自活动与运动基础，先提升日常活动消耗和久坐控制。" : "当前主要拖累来自训练负荷偏高，先让训练刺激和恢复能力重新匹配。") : "当前没有明显拖累项，下一阶段重点是保持稳定节奏，继续观察长期趋势。",
    nextFocus: [sleepRisk ? "未来7天优先把睡眠时长拉回到7小时左右。" : "继续保持稳定睡眠节奏。", lowActivity ? "将日常活动消耗提高到稳定区间。" : "维持当前活动与运动基础。", loadRisk ? "训练负荷偏高时，优先低强度活动或休息。" : "保持训练负荷与恢复匹配。"]
  };
}

function Card({ children, style }) { return <div style={{ ...sx.card, ...(style || {}) }}>{children}</div>; }
function Button({ children, active, onClick }) { return <button onClick={onClick} style={active ? sx.activeChip : sx.chip}>{children}</button>; }
function SectionTitle({ icon, title, right }) { return <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ borderRadius: 12, background: "#f1f5f9", padding: 8 }}>{icon}</span><h2 style={{ margin: 0, fontSize: 14, fontWeight: 900 }}>{title}</h2></div>{right || null}</div>; }

function Tile({ label, value, sub, score, target }) {
  return <div style={sx.tile}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, alignItems: "center" }}>
      <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>{label}</div>
      {score ? <span style={{ borderRadius: 999, background: "#eef2ff", color: "#4338ca", padding: "2px 6px", fontSize: 10, fontWeight: 900 }}>{score}</span> : null}
    </div>
    {target ? <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, minWidth: 0 }}>
        <span style={{ fontSize: 17, fontWeight: 950, color: "#111827", lineHeight: 1.1 }}>{value}</span>
        <span style={{ fontSize: 15, fontWeight: 800, color: "#cbd5e1" }}>/</span>
        <span style={{ fontSize: 15, fontWeight: 800, color: "#94a3b8" }}>{target}</span>
      </div>
      {sub ? <div style={{ marginTop: 4, fontSize: 10, color: sub.includes("扣分") ? "#e11d48" : "#94a3b8", lineHeight: 1.35 }}>{sub}</div> : null}
    </div> : <>
      <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900 }}>{value}</div>
      {sub ? <div style={{ marginTop: 2, fontSize: 11, color: "#94a3b8" }}>{sub}</div> : null}
    </>}
  </div>;
}

function TopTabs({ page, setPage }) { return <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, background: "#fff", border: "1px solid #e8eef6", borderRadius: 24, padding: 6, margin: "12px 16px 0" }}><button onClick={() => setPage("today")} style={page === "today" ? sx.activeChip : sx.chip}>今日行为</button><button onClick={() => setPage("longTerm")} style={page === "longTerm" ? sx.activeChip : sx.chip}>长期健康</button></div>; }

function RingScore({ name, item, onClick }) {
  const t = getTone(item.score);
  const size = 84;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const c = 2 * Math.PI * radius;
  const progress = c * (1 - item.score / 100);
  return <button onClick={onClick} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer" }}>
    <div style={{ borderRadius: 16, background: "#fff", border: `1px solid ${t.bd}`, padding: 10, minHeight: 124 }}>
      <div style={{ fontSize: 12, fontWeight: 900, color: "#334155", marginBottom: 6 }}>{name}</div>
      <div style={{ display: "grid", placeItems: "center" }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={t.fg} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={progress} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" style={{ fontSize: 16, fontWeight: 900, fill: "#0f172a" }}>{item.score}</text>
        </svg>
      </div>
      <div style={{ marginTop: 4, textAlign: "center", fontSize: 11, fontWeight: 800, color: t.fg }}>{item.tag}</div>
    </div>
  </button>;
}

function BehaviorSummary({ diet, training, sleep, onOpenDetail }) {
  const status = todayStatus(diet, training, sleep);
  const items = [["吃", diet], ["练", training], ["睡", sleep]];
  return <Card style={{ padding: 12 }}><div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>{items.map(([name, item], idx) => <RingScore key={name} name={name} item={item} onClick={() => onOpenDetail(idx === 0 ? "diet" : idx === 1 ? "training" : "sleep")} />)}</div><div style={{ marginTop: 12, borderRadius: 18, background: "#111827", color: "#fff", padding: 14 }}><div style={{ fontWeight: 900, fontSize: 14, lineHeight: 1.4 }}>{status.title}</div><div style={{ display: "grid", gap: 8, marginTop: 10 }}>{status.actions.map((action, index) => <div key={action} style={{ borderRadius: 12, background: "rgba(255,255,255,0.12)", padding: 9, fontSize: 12, fontWeight: 700, lineHeight: 1.45 }}>{index + 1}. {action}</div>)}</div></div></Card>;
}

function DetailCard({ type, item, onOpenDetail }) {
  const detail = behaviorDetail(type, item);
  const t = getTone(item.score);
  return <button onClick={() => onOpenDetail(type)} style={{ border: 0, background: "transparent", padding: 0, textAlign: "left", cursor: "pointer" }}><Card>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>{detail.title}</div>
        <div style={{ marginTop: 4, fontSize: 14, fontWeight: 900 }}>{item.title}</div>
        <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.5, color: "#64748b" }}>{detail.headline}</div>
      </div>
      <span style={{ alignSelf: "flex-start", borderRadius: 999, padding: "4px 8px", fontSize: 11, fontWeight: 900, background: t.bg, color: t.fg, border: `1px solid ${t.bd}` }}>{item.score} 分</span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
      {detail.tiles.map((tile) => <Tile key={tile[0]} label={tile[0]} value={tile[1]} sub={tile[2]} score={tile[3]} target={tile[4]} />)}
    </div>
    <div style={{ marginTop: 12, borderRadius: 18, background: "#111827", color: "#fff", padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 800 }}>提升建议</div>
          <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.5, fontWeight: 800 }}>{detail.action.text}</div>
        </div>
        <span style={{ flexShrink: 0, borderRadius: 999, background: "rgba(255,255,255,0.12)", padding: "6px 9px", fontSize: 12, fontWeight: 900 }}>{detail.action.gain}</span>
      </div>
    </div>
  </Card></button>;
}

function BehaviorTrendChart({ values, unit = "分" }) {
  const width = 320, height = 140;
  const min = Math.min(...values) - 4, max = Math.max(...values) + 4;
  const points = values.map((v, i) => {
    const x = (i / Math.max(values.length - 1, 1)) * width;
    const y = height - ((v - min) / Math.max(max - min, 1)) * height;
    return `${x},${y}`;
  }).join(" ");
  return <div>
    <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 800, marginBottom: 2 }}>{unit}</div>
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: 160, display: "block" }}>
      <line x1="0" y1={height} x2={width} y2={height} stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1="0" y1="0" x2="0" y2={height} stroke="#cbd5e1" strokeWidth="1.5" />
      <polyline points={points} fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {values.map((v, i) => {
        const x = (i / Math.max(values.length - 1, 1)) * width;
        const y = height - ((v - min) / Math.max(max - min, 1)) * height;
        return <circle key={i} cx={x} cy={y} r="3.5" fill="#111827" />;
      })}
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: -6, fontSize: 10, color: "#94a3b8", fontWeight: 800 }}>
      <span>5.1</span><span>5.31</span>
    </div>
  </div>;
}

function behaviorPeriodData(type, period, item) {
  const key = `${type}-${period}-${item.id}`;
  const map = {
    "diet-day-good": [86, 88, 90, 87, 89, 88, 90],
    "diet-day-lowProtein": [58, 60, 63, 62, 61, 64, 62],
    "diet-day-highEnergy": [52, 55, 53, 57, 56, 54, 55],
    "diet-week-good": [84, 86, 88, 89, 90, 91],
    "diet-week-lowProtein": [56, 58, 60, 61, 62, 63],
    "diet-week-highEnergy": [50, 52, 54, 55, 56, 55],
    "diet-month-good": [78, 80, 82, 84, 86, 88],
    "diet-month-lowProtein": [49, 52, 55, 58, 60, 62],
    "diet-month-highEnergy": [46, 49, 52, 54, 55, 55],
    "training-day-balanced": [82, 83, 84, 85, 83, 84, 84],
    "training-day-lowActivity": [52, 54, 56, 57, 58, 59, 58],
    "training-day-highLoad": [66, 65, 64, 63, 65, 64, 64],
    "training-week-balanced": [79, 81, 82, 84, 85, 86],
    "training-week-lowActivity": [50, 52, 54, 55, 57, 58],
    "training-week-highLoad": [62, 63, 64, 64, 65, 64],
    "training-month-balanced": [74, 76, 79, 81, 83, 84],
    "training-month-lowActivity": [45, 48, 50, 53, 56, 58],
    "training-month-highLoad": [58, 60, 62, 63, 64, 64],
    "sleep-day-good": [85, 86, 87, 88, 86, 87, 86],
    "sleep-day-short": [48, 50, 52, 53, 51, 52, 52],
    "sleep-day-fragmented": [54, 56, 58, 59, 57, 58, 59],
    "sleep-week-good": [82, 83, 85, 86, 87, 88],
    "sleep-week-short": [44, 46, 48, 50, 51, 52],
    "sleep-week-fragmented": [52, 54, 56, 57, 58, 59],
    "sleep-month-good": [76, 78, 80, 82, 84, 86],
    "sleep-month-short": [40, 43, 46, 48, 50, 52],
    "sleep-month-fragmented": [48, 50, 53, 55, 57, 59]
  };
  return map[key] || [60, 61, 62, 63, 64, 65];
}

function BehaviorDrillPage({ type, item, onBack }) {
  const [period, setPeriod] = useState("day");
  const detail = behaviorDetail(type, item);
  const trend = behaviorPeriodData(type, period, item);
  const periodText = period === "day" ? "日" : period === "week" ? "周" : "月";
  const extraPanel = type === "diet"
    ? <Card style={{ marginTop: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 900, marginBottom: 10 }}>今日饮食明细</div>
      <div style={{ borderRadius: 12, border: "1px solid #e8eef6", background: "#f8fafc", padding: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>今日摄入热量</div>
        <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 6 }}>
          <strong style={{ fontSize: 24 }}>{item.id === "highEnergy" ? "2380" : "1920"}</strong>
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>kcal</span>
          <span style={{ fontSize: 11, color: item.id === "highEnergy" ? "#e11d48" : "#059669", fontWeight: 800 }}>{item.id === "highEnergy" ? "高于目标" : "接近目标"}</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 10 }}>
        <Tile label="蛋白质" value={item.id === "lowProtein" ? "54g" : "92g"} sub="目标 ≥80g" />
        <Tile label="碳水" value={item.id === "highEnergy" ? "245g" : "198g"} sub="目标 180-240g" />
        <Tile label="脂肪" value={item.id === "highEnergy" ? "82g" : "58g"} sub="目标 45-70g" />
      </div>
      <div style={{ borderRadius: 12, border: "1px solid #e8eef6", padding: 10, fontSize: 12, lineHeight: 1.6, color: "#475569" }}>
        早餐：鸡蛋、燕麦、酸奶<br />
        午餐：米饭、鸡胸肉、蔬菜<br />
        晚餐：鱼、土豆、时蔬
      </div>
    </Card>
    : type === "training"
      ? <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 900, marginBottom: 10 }}>今日训练记录</div>
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ borderRadius: 12, border: "1px solid #e8eef6", padding: 10, fontSize: 12 }}><strong>力量训练</strong> · 42 分钟 · 训练负荷 {item.id === "highLoad" ? "偏高" : "适中"}</div>
          <div style={{ borderRadius: 12, border: "1px solid #e8eef6", padding: 10, fontSize: 12 }}><strong>有氧训练</strong> · 24 分钟 · 平均心率 148</div>
          <div style={{ borderRadius: 12, border: "1px solid #e8eef6", padding: 10, fontSize: 12 }}><strong>日常活动</strong> · 步数 {item.id === "lowActivity" ? "6200" : "9800"} · 久坐 {item.id === "lowActivity" ? "9.2h" : "5.4h"}</div>
        </div>
      </Card>
      : <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 900, marginBottom: 10 }}>今日睡眠分段</div>
        <div style={{ borderRadius: 12, border: "1px solid #e8eef6", padding: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1.4fr 1fr 0.8fr", gap: 4, height: 28, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ background: "#bfdbfe" }} />
            <div style={{ background: "#93c5fd" }} />
            <div style={{ background: "#60a5fa" }} />
            <div style={{ background: "#1d4ed8" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "#64748b" }}>
            <span>浅睡</span><span>核心睡眠</span><span>深睡</span><span>REM</span>
          </div>
        </div>
        <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <Tile label="总时长" value={item.id === "short" ? "5h24m" : "7h42m"} />
          <Tile label="夜醒" value={item.id === "fragmented" ? "5次" : "2次"} />
          <Tile label="睡眠效率" value={item.id === "fragmented" ? "76%" : "82%"} />
        </div>
      </Card>;
  return <section>
    <SectionTitle icon="‹" title={`${detail.title} · 详情`} right={<button onClick={onBack} style={{ ...sx.chip, padding: "6px 10px", fontSize: 11 }}>返回</button>} />
    <Card>
      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>{item.title}</div>
      <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900 }}>{item.score} 分</div>
      <div style={{ marginTop: 8, fontSize: 12, color: "#475569", lineHeight: 1.6 }}>{detail.headline}</div>
      <div style={{ fontSize: 13, fontWeight: 900, marginTop: 14, marginBottom: 10 }}>分数影响因子</div>
      <div style={{ display: "grid", gap: 8 }}>
        {detail.tiles.map((tile) => <div key={tile[0]} style={{ borderRadius: 12, border: "1px solid #e8eef6", background: "#f8fafc", padding: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <strong style={{ fontSize: 12 }}>{tile[0]}</strong>
            <span style={{ fontSize: 11, color: "#4338ca", fontWeight: 900 }}>{tile[3]}</span>
          </div>
          <div style={{ marginTop: 5, fontSize: 11, color: "#475569" }}>当前：{tile[1]}{tile[2] ? ` · ${tile[2]}` : ""}</div>
          <div style={{ marginTop: 2, fontSize: 11, color: "#64748b" }}>目标：{tile[4]}</div>
        </div>)}
      </div>
    </Card>
    {extraPanel}
    <Card style={{ marginTop: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 10 }}>
        <button onClick={() => setPeriod("day")} style={period === "day" ? sx.activeChip : sx.chip}>日</button>
        <button onClick={() => setPeriod("week")} style={period === "week" ? sx.activeChip : sx.chip}>周</button>
        <button onClick={() => setPeriod("month")} style={period === "month" ? sx.activeChip : sx.chip}>月</button>
      </div>
      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>周期趋势（{periodText}）</div>
      <BehaviorTrendChart values={trend} />
    </Card>
  </section>;
}

function MiniTrendLine({ unit }) {
  const points = [48, 54, 50, 58, 62, 56, 66].map((y, index) => `${index * 42},${80 - y}`).join(" ");
  const unitText = unit && unit.trim() ? unit : "状态";
  return <div style={{ marginTop: 12 }}>
    <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 800, marginBottom: 2 }}>{unitText}</div>
    <svg viewBox="0 0 252 90" style={{ width: "100%", height: 74, display: "block" }}>
      <line x1="0" y1="86" x2="252" y2="86" stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1="0" y1="0" x2="0" y2="86" stroke="#cbd5e1" strokeWidth="1.5" />
      <polyline points={points} fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="252" cy="14" r="4" fill="#111827" />
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: -4, fontSize: 10, color: "#94a3b8", fontWeight: 800 }}>
      <span>5.1</span><span>5.31</span>
    </div>
  </div>;
}

function CoreMetricCard({ data }) {
  return <Card style={{ borderColor: "#cbd5e1" }}>
    <div>
      <div style={{ fontSize: 13, color: "#111827", fontWeight: 950 }}>{data.title}</div>
      <div style={{ marginTop: 8, fontSize: 10, color: "#94a3b8", fontWeight: 800 }}>最新值</div>
      <div style={{ marginTop: 2 }}><strong style={{ fontSize: 32 }}>{data.value}</strong><span style={{ marginLeft: 4, color: "#94a3b8", fontSize: 12 }}>{data.unit}</span></div>
    </div>
    <div style={{ marginTop: 10, borderRadius: 12, background: "#f8fafc", border: "1px solid #e8eef6", padding: 9, fontSize: 11, color: "#64748b", lineHeight: 1.45, fontWeight: 700 }}>
      变化：<span style={{ color: "#334155", fontWeight: 900 }}>{data.status}</span>
    </div>
    <MiniTrendLine unit={data.unit} />
    {data.advice ? <div style={{ marginTop: 10, borderRadius: 16, background: "#f8fafc", border: "1px solid #e8eef6", padding: 12, fontSize: 12, color: "#334155", lineHeight: 1.55, fontWeight: 750 }}>
      <strong style={{ color: "#111827" }}>建议：</strong>{data.advice}
    </div> : null}
  </Card>;
}

function ObserveMetricCard({ data }) {
  return <div style={{ borderRadius: 16, background: "#fff", border: "1px solid #e8eef6", padding: 12 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
      <div>
        <div style={{ fontSize: 11, color: "#64748b", fontWeight: 800 }}>{data.title}</div>
        <div style={{ marginTop: 3, fontSize: 10, color: "#94a3b8", fontWeight: 800 }}>最新值</div>
        <div style={{ marginTop: 2 }}><strong style={{ fontSize: 22 }}>{data.value}</strong><span style={{ marginLeft: 3, color: "#94a3b8", fontSize: 11 }}>{data.unit}</span></div>
      </div>
      <span style={{ borderRadius: 999, background: "#f8fafc", color: "#475569", padding: "4px 8px", fontSize: 10, fontWeight: 900 }}>观测</span>
    </div>
    <div style={{ marginTop: 10, borderRadius: 12, background: "#f8fafc", border: "1px solid #e8eef6", padding: 9, fontSize: 11, color: "#64748b", lineHeight: 1.45, fontWeight: 700 }}>
      变化：<span style={{ color: "#334155", fontWeight: 900 }}>{data.status}</span>
    </div>
  </div>;
}

function Dashboard({ goal, setGoal, selected, setSelected, state }) {
  const [customOpen, setCustomOpen] = useState(false);
  const goalInfo = DATA.goals[goal];
  const core = selected[goal].core.map((id) => metricData(id, "core", state));
  const observe = selected[goal].observe.map((id) => metricData(id, "observe", state));

  function setPlacement(id, placement) {
    setSelected((prev) => {
      const withoutCore = prev[goal].core.filter((item) => item !== id);
      const withoutObserve = prev[goal].observe.filter((item) => item !== id);
      return { ...prev, [goal]: { core: placement === "core" ? withoutCore.concat(id) : withoutCore, observe: placement === "observe" ? withoutObserve.concat(id) : withoutObserve } };
    });
  }

  if (customOpen) {
    return <CustomMetricsPage goal={goal} goalInfo={goalInfo} selected={selected} setPlacement={setPlacement} onBack={() => setCustomOpen(false)} />;
  }

  return <section>
    <SectionTitle icon="3" title="我关注的数据" right={<button onClick={() => setCustomOpen(true)} style={{ ...sx.activeChip, fontSize: 11 }}>+ 自定义</button>} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, background: "#fff", border: "1px solid #e8eef6", borderRadius: 24, padding: 8, marginBottom: 12 }}>
      {Object.keys(DATA.goals).map((key) => <button key={key} onClick={() => setGoal(key)} style={key === goal ? sx.activeChip : sx.chip}>{DATA.goals[key].short}</button>)}
    </div>
    <MetricGroup title="核心数据" cards={core} variant="core" />
    <MetricGroup title="观测数据" cards={observe} variant="observe" />
  </section>;
}

function CustomMetricsPage({ goal, goalInfo, selected, setPlacement, onBack }) {
  return <section>
    <SectionTitle icon="‹" title="自定义数据" right={<button onClick={onBack} style={{ ...sx.chip, padding: "6px 10px", fontSize: 11 }}>完成</button>} />
    <Card style={{ background: "#111827", color: "#fff", marginBottom: 12 }}>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 800 }}>当前目标</div>
      <div style={{ marginTop: 4, fontSize: 18, fontWeight: 950 }}>{goalInfo.label}</div>
      <div style={{ marginTop: 10, borderRadius: 14, background: "rgba(255,255,255,0.1)", padding: 10, fontSize: 12, lineHeight: 1.55, fontWeight: 700 }}>
        每个指标可以放入核心数据、观测数据，或暂时不展示。核心数据和观测数据都优先展示当前最新值；今日涨跌、上升或下降只作为辅助说明。
      </div>
    </Card>
    <div style={{ display: "grid", gap: 10 }}>
      {DATA.custom[goal].map((id) => {
        const placement = selected[goal].core.includes(id) ? "core" : selected[goal].observe.includes(id) ? "observe" : "hidden";
        return <Card key={id} style={{ padding: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
            <div>
              <strong style={{ fontSize: 13 }}>{DATA.labels[id]}</strong>
              <div style={{ marginTop: 4, fontSize: 11, color: "#64748b", fontWeight: 700 }}>
                当前：{placement === "core" ? "核心数据" : placement === "observe" ? "观测数据" : "不展示"}
              </div>
            </div>
            <span style={{ borderRadius: 999, background: placement === "core" ? "#111827" : placement === "observe" ? "#f1f5f9" : "#fff", color: placement === "core" ? "#fff" : "#64748b", border: placement === "hidden" ? "1px solid #e8eef6" : 0, padding: "4px 8px", fontSize: 10, fontWeight: 900 }}>
              {placement === "core" ? "核心" : placement === "observe" ? "观测" : "隐藏"}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginTop: 12 }}>
            <button onClick={() => setPlacement(id, placement === "core" ? "hidden" : "core")} style={placement === "core" ? sx.activeChip : sx.chip}>核心</button>
            <button onClick={() => setPlacement(id, placement === "observe" ? "hidden" : "observe")} style={placement === "observe" ? sx.activeChip : sx.chip}>观测</button>
            <button onClick={() => setPlacement(id, "hidden")} style={placement === "hidden" ? sx.activeChip : sx.chip}>隐藏</button>
          </div>
        </Card>;
      })}
    </div>
  </section>;
}

function MetricGroup({ title, cards, variant }) {
  return <div style={{ marginTop: 20 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><strong style={{ fontSize: 12 }}>{title}</strong><span style={{ fontSize: 10, color: "#64748b", fontWeight: 900 }}>{cards.length} 项</span></div>
    <div style={{ display: "grid", gap: variant === "observe" ? 8 : 12 }}>
      {cards.map((item) => variant === "core" ? <CoreMetricCard key={`${item.role}-${item.id}`} data={item} /> : <ObserveMetricCard key={`${item.role}-${item.id}`} data={item} />)}
    </div>
  </div>;
}

function LongTermHealth({ state }) {
  const [bodyAgeOpen, setBodyAgeOpen] = useState(false);
  const data = longTermData(state);
  if (bodyAgeOpen) return <BodyAgeDetail data={data} onBack={() => setBodyAgeOpen(false)} />;
  const confidenceColor = data.summary.confidence.value >= 85 ? "#059669" : data.summary.confidence.value >= 70 ? "#d97706" : "#e11d48";
  return <section><SectionTitle icon="L" title="长期健康" /><button onClick={() => setBodyAgeOpen(true)} style={{ width: "100%", textAlign: "left", border: 0, cursor: "pointer", borderRadius: 22, background: "#111827", color: "#fff", padding: 16, marginBottom: 12 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}><div><div style={{ fontSize: 12, opacity: 0.75, fontWeight: 700 }}>{data.summary.title}</div><div style={{ marginTop: 6, fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 800 }}>{data.summary.updateInfo} · {data.summary.nextUpdate}</div></div><span style={{ borderRadius: 999, background: "rgba(255,255,255,0.12)", padding: "4px 10px", fontSize: 11, fontWeight: 900 }}>查看详情 ›</span></div><div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginTop: 10 }}><strong style={{ fontSize: 42, lineHeight: 1 }}>{data.summary.value}</strong><span style={{ paddingBottom: 5, fontSize: 14, fontWeight: 800 }}>{data.summary.unit}</span><span style={{ alignSelf: "center", marginLeft: 8, borderRadius: 999, background: "rgba(255,255,255,0.12)", padding: "4px 10px", fontSize: 11, fontWeight: 900 }}>{data.summary.tag}</span></div><div style={{ marginTop: 10, borderRadius: 14, background: "rgba(255,255,255,0.1)", padding: 10, fontSize: 12, lineHeight: 1.6, fontWeight: 700 }}>{data.summary.text}</div><div style={{ marginTop: 10, borderRadius: 14, background: "#fff", color: "#111827", padding: 10 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}><span style={{ fontSize: 12, color: "#475569", fontWeight: 900 }}>置信度</span><span style={{ fontSize: 12, color: confidenceColor, fontWeight: 900 }}>{data.summary.confidence.value}% · {data.summary.confidence.tag}</span></div><div style={{ height: 6, borderRadius: 999, background: "#e8eef6", overflow: "hidden" }}><div style={{ width: `${data.summary.confidence.value}%`, height: "100%", background: confidenceColor }} /></div>{data.summary.confidence.value < 75 ? <div style={{ marginTop: 8, fontSize: 11, lineHeight: 1.45, color: "#64748b", fontWeight: 700 }}>补全数据可提升置信度：{data.summary.confidence.missing.join("、")}</div> : null}</div></button><div style={{ display: "grid", gap: 20 }}><div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><strong style={{ fontSize: 12 }}>健康资产</strong><span style={{ fontSize: 10, color: "#64748b", fontWeight: 900 }}>近30天</span></div><div style={{ display: "grid", gap: 12 }}>{data.assets.map((asset) => <HealthAssetCard key={asset.title} asset={asset} />)}</div></div><Card><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><strong style={{ fontSize: 15 }}>下阶段重点</strong><span style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>未来7天</span></div><div style={{ marginBottom: 10, borderRadius: 14, background: "#f8fafc", border: "1px solid #e8eef6", padding: 10, fontSize: 12, color: "#475569", lineHeight: 1.5, fontWeight: 700 }}>{data.dragSummary}</div><div style={{ display: "grid", gap: 8 }}>{data.nextFocus.map((text, index) => <div key={text} style={{ borderRadius: 14, border: "1px solid #e8eef6", padding: 10, fontSize: 12, fontWeight: 800, lineHeight: 1.5 }}>{index + 1}. {text}</div>)}</div></Card></div></section>;
}

function BodyAgeDetail({ data, onBack }) {
  const confidenceColor = data.summary.confidence.value >= 85 ? "#059669" : data.summary.confidence.value >= 70 ? "#d97706" : "#e11d48";
  return <section>
    <SectionTitle icon="‹" title="身体年龄详情" right={<button onClick={onBack} style={{ ...sx.chip, padding: "6px 10px", fontSize: 11 }}>返回</button>} />
    <Card style={{ background: "#111827", color: "#fff" }}>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 800 }}>{data.summary.updateInfo} · {data.summary.nextUpdate}</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginTop: 8 }}><strong style={{ fontSize: 42, lineHeight: 1 }}>{data.summary.value}</strong><span style={{ paddingBottom: 5, fontSize: 14, fontWeight: 800 }}>{data.summary.unit}</span><span style={{ alignSelf: "center", marginLeft: 8, borderRadius: 999, background: "rgba(255,255,255,0.12)", padding: "4px 10px", fontSize: 11, fontWeight: 900 }}>{data.summary.tag}</span></div>
      <div style={{ marginTop: 10, borderRadius: 14, background: "rgba(255,255,255,0.1)", padding: 10, fontSize: 12, lineHeight: 1.6, fontWeight: 700 }}>身体年龄不是单日结论，而是基于近30天体态、活动、睡眠和恢复趋势估算，每7天重新计算一次。</div>
    </Card>
    <Card style={{ marginTop: 12, borderColor: data.summary.confidence.value < 75 ? "#fed7aa" : "#e8eef6", background: data.summary.confidence.value < 75 ? "#fff7ed" : "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}><strong style={{ fontSize: 13 }}>置信度</strong><span style={{ fontSize: 12, color: confidenceColor, fontWeight: 900 }}>{data.summary.confidence.value}% · {data.summary.confidence.tag}</span></div>
      <div style={{ height: 7, borderRadius: 999, background: data.summary.confidence.value < 75 ? "#fed7aa" : "#e8eef6", overflow: "hidden", marginBottom: 9 }}><div style={{ width: `${data.summary.confidence.value}%`, height: "100%", background: confidenceColor }} /></div>
      <div style={{ fontSize: 12, color: data.summary.confidence.value < 75 ? "#9a3412" : "#475569", lineHeight: 1.5, fontWeight: 700 }}>{data.summary.confidence.text}</div>
      {data.summary.confidence.value < 75 ? <div style={{ marginTop: 8, fontSize: 11, color: "#9a3412", lineHeight: 1.45, fontWeight: 700 }}>补全数据可提升置信度：{data.summary.confidence.missing.join("、")}</div> : null}
    </Card>
    <Card style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><strong style={{ fontSize: 15 }}>身体年龄趋势</strong><span style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>近8周</span></div>
      <BodyAgeTrendChart trend={data.trend} />
    </Card>
    <Card style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><strong style={{ fontSize: 15 }}>计算逻辑</strong><span style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>主要因子</span></div>
      <div style={{ display: "grid", gap: 8 }}>
        {data.factors.map((factor) => {
          const positive = factor.effect.startsWith("+");
          return <div key={factor.name} style={{ borderRadius: 14, border: "1px solid #e8eef6", padding: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><strong style={{ fontSize: 12 }}>{factor.name}</strong><span style={{ fontSize: 12, fontWeight: 900, color: positive ? "#e11d48" : "#059669" }}>{factor.effect}</span></div>
            <div style={{ marginTop: 5, fontSize: 11, color: "#64748b", lineHeight: 1.45 }}>权重 {factor.weight} · {factor.metrics}</div>
            <div style={{ marginTop: 8, borderRadius: 12, background: "#f8fafc", padding: 9, fontSize: 11, color: "#475569", lineHeight: 1.45, fontWeight: 700 }}>改善标准：{factor.good}</div>
          </div>;
        })}
      </div>
    </Card>
  </section>;
}

function BodyAgeTrendChart({ trend }) {
  const width = 300, height = 120;
  const values = trend.map((item) => item.value);
  const min = Math.min(...values) - 0.4;
  const max = Math.max(...values) + 0.4;
  const points = trend.map((item, index) => {
    const x = (index / Math.max(trend.length - 1, 1)) * width;
    const y = height - ((item.value - min) / Math.max(max - min, 1)) * height;
    return `${x},${y}`;
  }).join(" ");
  return <div>
    <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 800, marginBottom: 2 }}>岁</div>
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: 150, display: "block" }}>
      <line x1="0" y1={height} x2={width} y2={height} stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1="0" y1="0" x2="0" y2={height} stroke="#cbd5e1" strokeWidth="1.5" />
      <polyline points={points} fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {trend.map((item, index) => { const x = (index / Math.max(trend.length - 1, 1)) * width; const y = height - ((item.value - min) / Math.max(max - min, 1)) * height; return <circle key={item.label} cx={x} cy={y} r="4" fill="#111827" />; })}
    </svg>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: -8, fontSize: 10, color: "#94a3b8", fontWeight: 800 }}><span>5.1</span><span>5.31</span></div>
  </div>;
}

function HealthAssetCard({ asset }) {
  const statusColor = asset.status === "改善" || asset.status === "稳定" ? "#059669" : asset.status === "观察" ? "#d97706" : "#e11d48";
  const ageImpactPositive = asset.ageImpact.startsWith("+");
  const ageImpactColor = ageImpactPositive ? "#e11d48" : "#059669";
  return <Card><div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><div><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 13, fontWeight: 900 }}>{asset.title}</span><span style={{ borderRadius: 999, background: statusColor === "#059669" ? "#ecfdf5" : statusColor === "#d97706" ? "#fffbeb" : "#fff1f2", color: statusColor, padding: "3px 8px", fontSize: 10, fontWeight: 900 }}>{asset.status}</span></div><div style={{ marginTop: 6, fontSize: 12, color: "#475569", lineHeight: 1.5 }}>{asset.text}</div></div><div style={{ flexShrink: 0, textAlign: "right" }}><div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 800, marginBottom: 4 }}>身体年龄</div><span style={{ borderRadius: 999, background: ageImpactPositive ? "#fff1f2" : "#ecfdf5", color: ageImpactColor, padding: "5px 9px", fontSize: 12, fontWeight: 900 }}>{asset.ageImpact}</span></div></div><div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginTop: 12 }}>{asset.metrics.map((metric) => <Tile key={metric.name} label={metric.name} value={metric.value} sub={metric.sub} />)}</div></Card>;
}

export default function HealthDataPageInteractiveDemo() {
  const [page, setPage] = useState("today");
  const [goal, setGoal] = useState("fatLoss");
  const [drillType, setDrillType] = useState(null);
  const [dietId, setDietId] = useState("lowProtein");
  const [trainingId, setTrainingId] = useState("highLoad");
  const [sleepId, setSleepId] = useState("short");
  const [selected, setSelected] = useState(() => JSON.parse(JSON.stringify(DATA.goals)));
  const diet = getBehavior("diet", dietId);
  const training = getBehavior("training", trainingId);
  const sleep = getBehavior("sleep", sleepId);
  const appState = useMemo(() => ({ diet, training, sleep }), [diet, training, sleep]);
  const drillItem = drillType === "diet" ? diet : drillType === "training" ? training : drillType === "sleep" ? sleep : null;
  return <div style={sx.app}>
    <div style={{ textAlign: "center", marginBottom: 24 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #e2e8f0", borderRadius: 999, background: "#fff", padding: "6px 12px", fontSize: 12, fontWeight: 800 }}>健康数据页 · 交互 Demo</div>
      <h1 style={{ margin: "16px 0 0", fontSize: 32, lineHeight: 1.1 }}>目标数据看板 × 自定义数据选择</h1>
    </div>
    <div style={sx.shell}>
      <div style={sx.phone}>
        <div style={sx.screen}>
          <div style={{ height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 80, height: 6, borderRadius: 999, background: "#cbd5e1" }} /></div>
          <div style={{ maxHeight: 820, overflow: "auto", paddingBottom: 96 }}>
            <div style={{ background: "#111827", color: "#fff", padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 700 }}>健康数据</div>
                  <div style={{ marginTop: 4, fontSize: 26, fontWeight: 900 }}>{page === "today" ? "今日行为反馈" : "长期健康趋势"}</div>
                </div>
                <button onClick={() => { setDietId("good"); setTrainingId("balanced"); setSleepId("good"); }} style={{ border: 0, borderRadius: 999, background: "rgba(255,255,255,0.12)", color: "#fff", padding: 10, cursor: "pointer" }}>↻</button>
              </div>
            </div>
            <TopTabs page={page} setPage={setPage} />
            <div style={{ display: "grid", gap: 24, padding: 16 }}>
              {page === "today" ? <>
                {drillType && drillItem ? <BehaviorDrillPage type={drillType} item={drillItem} onBack={() => setDrillType(null)} /> : <>
                  <section><SectionTitle icon="1" title="今日总览" /><BehaviorSummary diet={diet} training={training} sleep={sleep} onOpenDetail={setDrillType} /></section>
                  <section><SectionTitle icon="2" title="行为数据解释" /><div style={{ display: "grid", gap: 12 }}><DetailCard type="diet" item={diet} onOpenDetail={setDrillType} /><DetailCard type="training" item={training} onOpenDetail={setDrillType} /><DetailCard type="sleep" item={sleep} onOpenDetail={setDrillType} /></div></section>
                  <Dashboard goal={goal} setGoal={setGoal} selected={selected} setSelected={setSelected} state={appState} />
                </>}
              </> : <LongTermHealth state={appState} />}
            </div>
          </div>
        </div>
      </div>
      <Card style={{ height: "fit-content" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <span style={{ borderRadius: 16, background: "#111827", color: "#fff", padding: 10 }}>i</span>
          <div><h2 style={{ margin: 0, fontSize: 18 }}>交互说明</h2><p style={{ margin: "4px 0 0", color: "#475569", lineHeight: 1.6, fontSize: 14 }}>左侧顶部 Tab 可在“今日行为”和“长期健康”两个平级页面之间切换。核心数据和观测数据都优先展示当前最新值，例如体重优先展示当前体重，今日涨跌作为辅助说明。</p></div>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          <DemoSwitch title="演示切换 · 吃" options={DATA.behavior.diet} value={dietId} onChange={setDietId} />
          <DemoSwitch title="演示切换 · 练" options={DATA.behavior.training} value={trainingId} onChange={setTrainingId} />
          <DemoSwitch title="演示切换 · 睡" options={DATA.behavior.sleep} value={sleepId} onChange={setSleepId} />
        </div>
      </Card>
    </div>
  </div>;
}

function DemoSwitch({ title, options, value, onChange }) {
  return <div><div style={{ fontSize: 12, fontWeight: 900, marginBottom: 8 }}>{title}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{options.map((opt) => <Button key={opt.id} active={value === opt.id} onClick={() => onChange(opt.id)}>{opt.label}</Button>)}</div></div>;
}
