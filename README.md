# 🧭 Web AI Travel Planner

## ✨ 项目简介
本项目是一个基于 AI 的智能旅行规划 Web 应用，旨在帮助用户快速生成个性化的旅行路线和预算建议，并支持语音输入与实时规划。

主要功能：
- 智能行程规划（AI 自动生成路线）
- 语音输入与语音预算记录
- 费用预算与管理
- 用户登录 / 注册 / 行程保存（Supabase）
- 地图展示与路线可视化（高德地图）
- 数据云端同步

---

## 🧠 技术栈
- **前端框架**：React + Vite + TypeScript + TailwindCSS  
- **数据库与认证**：Supabase  
- **语音识别**：科大讯飞 / Web Speech API  
- **地图服务**：高德地图 API  
- **大语言模型**：阿里云百炼平台（兼容 OpenAI API 格式）

---

## ⚙️ 本地运行
直接在项目根目录执行以下命令即可安装依赖、创建环境变量并启动项目：

```bash
# 克隆仓库
git clone https://github.com/Rjjnb/web-ai-travel-planner.git
cd web-ai-travel-planner

# 安装依赖
npm install

# 创建 .env.local 文件（示例）
echo "# Supabase
VITE_SUPABASE_URL=你的SupabaseURL
VITE_SUPABASE_ANON_KEY=你的AnonKey

# 模型配置
VITE_OPENAI_API_KEY=你的APIKey
VITE_OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_OPENAI_MODEL=qwen-turbo

# 高德地图
VITE_AMAP_KEY=你的高德Web服务Key" > .env.local

# 启动项目
npm run dev

