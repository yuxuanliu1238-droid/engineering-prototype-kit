import reviewConfig from "./review-scenarios.json";
export { reviewConfig };
export const NAVIGATION = [
  { id: "operations", icon: "records", label: "业务管理", children: [
    { id: "records", icon: "records", label: "业务列表" },
    { id: "exceptions", icon: "alert", label: "异常中心" },
  ] },
  { id: "settings", icon: "settings", label: "系统配置", children: [
    { id: "rules", icon: "settings", label: "规则配置" },
  ] },
];
export const SOURCE_LABELS = {
  "material-explicit": "材料明确",
  "flow-inferred": "流程推导",
  "ai-candidate": "AI 候选",
  "product-confirmed": "产品确认",
};
