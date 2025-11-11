# 🧭 Web AI Travel Planner

## ✨ 项目简介
本项目是一个基于 AI 的智能旅行规划 Web 应用，帮助用户快速生成个性化旅行路线和预算建议，支持语音输入、地图可视化和行程保存。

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

## ⚙️ 本地运行（一步完成）
在项目根目录直接执行以下命令即可：

```bash
# 克隆仓库
git clone https://github.com/Rjjnb/web-ai-travel-planner.git
cd web-ai-travel-planner

# 安装依赖并创建 .env.local
npm install
cat <<EOF > .env.local
# Supabase
VITE_SUPABASE_URL=你的SupabaseURL
VITE_SUPABASE_ANON_KEY=你的AnonKey

# 模型配置
VITE_OPENAI_API_KEY=你的APIKey
VITE_OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_OPENAI_MODEL=qwen-turbo

# 高德地图
VITE_AMAP_KEY=你的高德Web服务Key
EOF

# 启动开发服务器
npm run dev

# 浏览器访问：http://localhost:5173
#项目也同时上传了image文件
# 下载或克隆仓库
git clone https://github.com/Rjjnb/web-ai-travel-planner.git
cd web-ai-travel-planner

# 加载 Docker 镜像
docker load -i web-ai-travel-planner.tar

# 运行容器（映射本地 5173 端口）
docker run -p 5173:80 web-ai-travel-planner

