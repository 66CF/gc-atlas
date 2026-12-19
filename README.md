# GC Atlas

浦江选课评价前端预览。基于 [UW Flow](https://github.com/UWFlow/uwflow) 的 React 工程，保留其 MIT 许可证。极光组件来自 [Aceternity UI](https://ui.aceternity.com/components/aurora-background)。

## Vercel

导入仓库，根目录保持为仓库根目录，使用 Other 和仓库内的 `vercel.json`。默认无需环境变量。构建使用 Bun 1.4.4 和 `build:atlas`，输出到 `build-atlas`。

预览使用静态快照，包含 421 门课程、118 位教师、300 条开课记录和 331 条评价。历史评价取自 [CourseReview 公开数据](https://github.com/Tech-JI/CourseReview/blob/HEAD/data/legacy_reviews.csv)，其中一条纯图片评价只显示占位提示。ENGL 2000J 的 3 条模拟评价与对应评分用于界面演示。快照不会自动跟随本地数据库更新。可搜索课程、筛选、查看课程与教师详情，切换浏览器语言或系统外观。登录、投稿、投票和上传关闭。星标只保存到当前浏览器。

- `/explore` 课程列表
- `/course/162` 英语写作
- `/course/220` 计算机视觉

## 本地运行

```sh
bun install --frozen-lockfile
bun run atlas
```

## 接入后端

仅在已准备好 CourseReview 服务后设置 `REACT_APP_DEMO=false` 并重新构建。线上还需配置 `REACT_APP_API_BASE_URL`、跨域会话与 CSRF，或自行在 SPA 回退规则之前添加同源 API 代理。详见 [ATLAS.md](ATLAS.md)。本仓库不包含数据库、用户数据或后端服务。
