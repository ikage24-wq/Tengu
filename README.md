# Tengu

A 2D side-scrolling RPG you can play with friends.

- **Play:** https://ikage24-wq.github.io/Tengu/
- **Windows:** [Releases](https://github.com/ikage24-wq/Tengu/releases) (updates itself)

```sh
npm start         # http://localhost:8000
npm test
npm run dist      # build the .exe
node tools/release.mjs            # the last release, and what's new since
node tools/release.mjs --dry-run  # a whole release built and checked in a separate copy, then the steps to publish
npm run release   # publish an update (needs GH_TOKEN)
```
