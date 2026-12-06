# タバココ / TABACOCO

たばこが吸える店と喫煙所を、地図とリストですぐ探せるWebアプリ。

- 公開ページ: https://70ccc.github.io/tabacoco/
- 対応エリア: 高槻、なんば
- 言語: 日本語 / 한국어

## 中身

| 場所 | 内容 |
|---|---|
| `index.html` `app.css` `app.js` | アプリ本体 |
| `map-style.json` | 白地に黒い線の地図スタイル |
| `data/spots.json` | 店と喫煙所のデータ |
| `data/geo.json` | 住所から求めた緯度経度（あれば地図のピンに使う） |
| `tools/` | データを作り直すスクリプトと元データ |
| `vendor/` | 地図ライブラリ MapLibre GL JS |

## データを作り直す

```
python3 tools/build_data.py
```

## 地図について

- 地図の表示: [MapLibre GL JS](https://maplibre.org/)
- 地図タイル: [OpenFreeMap](https://openfreemap.org/) © [OpenMapTiles](https://www.openmaptiles.org/) Data from [OpenStreetMap](https://www.openstreetmap.org/copyright)
- 町の代表点: [Geolonia 住所データ](https://github.com/geolonia/japanese-addresses)（CC BY 4.0）
- 駅の位置: [station_database](https://github.com/Seo-4d696b75/station_database)（CC BY-SA 4.0）
