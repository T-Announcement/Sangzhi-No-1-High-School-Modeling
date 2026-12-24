# 桑植一中三维校园 · V1.20

**Sangzhi No. 1 High School Modeling**

这是湖南省桑植县第一中学方家坪高中部的非官方三维复原。仓库提供可离线运行的三维校园和生成 Blender 工程的源码。建筑、照明与作息均为模拟，部分尺寸及室内结构来自估绘。

![科技楼后路夜景](preview/back-road.jpg)

## 离线查看

下载仓库并完整解压，在支持 WebGL 2 和硬件加速的桌面浏览器中打开 [sangzhi-campus/dist/index.html](sangzhi-campus/dist/index.html)。请保留同目录的脚本和材质文件。网页无需联网。运行文件校验值见 [VIEWER-SHA256SUMS.txt](VIEWER-SHA256SUMS.txt)。

- 拖动鼠标环视。用 WASD 移动，Q 和 E 调整高度，Shift 加速，Home 回到初始机位。
- T 切换日间、黄昏和夜间。P 播放或暂停时间。I 切换界面，H 查看帮助。

## 本次修订

窗台盆栽随楼层灯光变化。室内篮球馆的 18 盏灯向下投光，拱顶外侧保留夜色。女生院门补齐顶灯和壁灯照明，科技楼后路新增 9 盏路灯，中心广场西南弯道补齐路缘石。

| 窗台 | 篮球馆 | 院门 |
| --- | --- | --- |
| ![盆栽](preview/plants.jpg) | ![篮球馆](preview/arena.jpg) | ![院门](preview/entrance.jpg) |

## 构建与测试

开发环境使用 Windows、Microsoft Edge、Python 3.11 以上、Node.js 和 Blender 5.3.1，确保命令行可以找到 node 与 blender。仅查看网页时不需要安装构建工具。

```powershell
python -m pip install numpy opencv-python scikit-image shapely playwright
python film/campus.py web
python film/campus.py package --output "../Sangzhi-V1.20"
```

在仓库根目录执行。打包会生成网页与 Blender 工程、重开工程并验证光照和通行。输出目录需为新目录。说明见 [建模说明](第二十版说明.md)。

## 授权与来源

项目原创程序代码以 [MIT 许可](LICENSE) 开源。三维引擎保留 [Three.js 许可](sangzhi-campus/dist/vendor/LICENSE)。学校名称、校徽与其他标识的权利归相应权利人，程序许可不覆盖这些标识。项目与校方没有隶属关系。

材质与环境贴图来自 [Poly Haven 的 CC0 资源](https://polyhaven.com/license)，包括 [Kloofendal 48d](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[Tree Bark 03](https://polyhaven.com/a/tree_bark_03)、[Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall)、[Concrete Pavement](https://polyhaven.com/a/concrete_pavement)、[Asphalt 02](https://polyhaven.com/a/asphalt_02) 和 [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)。
