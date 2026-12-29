## [3.1.1](https://github.com/Avivbens/shell-config/compare/v3.1.0...v3.1.1) (2026-12-29)


### Bug Fixes

* **assets:** trust the ssh signing key so git can check its signatures ([e26e997](https://github.com/Avivbens/shell-config/commit/e26e9971ee8a73021077b92b29def691f7f62cea))

# [3.1.0](https://github.com/Avivbens/shell-config/compare/v3.0.1...v3.1.0) (2026-12-29)


### Bug Fixes

* **apps:** add `AllMyBatteries` ([5a656eb](https://github.com/Avivbens/shell-config/commit/5a656eb803504cb23058e1c59cf75814b90279de))
* **apps:** install `Docker` with `Colima` ([a7c7072](https://github.com/Avivbens/shell-config/commit/a7c7072edb6b650c937a59dbc7e403af6d221121))


### Features

* **assets:** set up an ssh signing key for a git profile ([e730890](https://github.com/Avivbens/shell-config/commit/e7308909482f2b8ca56a312f24abba509ee9c409))
* **shell:** load git signing keys from the keychain ([dcf9e7f](https://github.com/Avivbens/shell-config/commit/dcf9e7fd241a81ee24d3a09106d87cb26c8e0135))

## [3.0.1](https://github.com/Avivbens/shell-config/compare/v3.0.0...v3.0.1) (2026-12-17)


### Bug Fixes

* **git:** support new `auto` git profile mode ([30446e4](https://github.com/Avivbens/shell-config/commit/30446e481f4d3f89e14ac6b54065954a35938354))

# [3.0.0](https://github.com/Avivbens/shell-config/compare/v2.24.3...v3.0.0) (2026-12-08)


### Bug Fixes

* **init:** find the bundled zsh files from any folder ([8972a5d](https://github.com/Avivbens/shell-config/commit/8972a5dcd842d05e09132337ddc74e4dd5f9e7e8))
* **init:** finish in the terminal that ran the install ([834e6d4](https://github.com/Avivbens/shell-config/commit/834e6d47b3ce180b047673c12b683a4a48858282))
* **init:** install from the release built for this mac ([e1d35d9](https://github.com/Avivbens/shell-config/commit/e1d35d911a6b222ebe4ba663c57df7cc2f0628a4))
* **init:** install homebrew natively without disabling tls checks ([60b3294](https://github.com/Avivbens/shell-config/commit/60b3294d6b7c053d173d0a0027b3cbee0a1d9838))
* **init:** keep the .zshrc backup off the desktop ([c0e62dd](https://github.com/Avivbens/shell-config/commit/c0e62dd8cc6d9b921f30f3878245ebf3ecf02bb5))
* **init:** leave system folder permissions alone ([c22c584](https://github.com/Avivbens/shell-config/commit/c22c584dce237cbf019ef563610027aa97bd97da))
* **init:** let homebrew install the command line tools ([75e4e60](https://github.com/Avivbens/shell-config/commit/75e4e602bc49a5f37132cf45b6492dc605f42553))
* **init:** never copy the zsh files onto themselves ([ea68052](https://github.com/Avivbens/shell-config/commit/ea68052d12a72dadd35688c4cf6e9bfafd2eed50))
* **init:** stop early on macos below 13.5 ([71a0e68](https://github.com/Avivbens/shell-config/commit/71a0e685f6d63578b6d8ca200a427006ec6f5e4d))
* **init:** stop on a failed download ([6fea37e](https://github.com/Avivbens/shell-config/commit/6fea37e560aa273a636261b0658070033a0da57c))
* **main:** exit 0 after --help and --version ([a9e9143](https://github.com/Avivbens/shell-config/commit/a9e914362a65e3407e8e6fa09059ea51a948c840))
* **pack:** build native arm64 and x64 binaries ([1ccb89f](https://github.com/Avivbens/shell-config/commit/1ccb89f826f924a8450d969b173b6e9b1f3f6b2d))
* **update:** download the binary built for this mac ([dc9e86c](https://github.com/Avivbens/shell-config/commit/dc9e86c6d64cbab60cfbf966ca4f70b2e11fd1e4))
* **update:** find any release by its tag ([e349abb](https://github.com/Avivbens/shell-config/commit/e349abbe90a0cb7d2b67f7a358113143a0940ed8))
* **update:** offer the native build on apple silicon ([a66723a](https://github.com/Avivbens/shell-config/commit/a66723ae99eeffa45511b70194a6791c355e1e72))
* **update:** run init in the terminal that ran update ([2bb8827](https://github.com/Avivbens/shell-config/commit/2bb882746913493ab79579f3792a58411304e918))
* **update:** stop the update check from blocking every command ([9ce1a03](https://github.com/Avivbens/shell-config/commit/9ce1a03b79e0c920860898c3ef8052d37c49410d))
* **update:** time out the update check behind an unreachable proxy ([74662e6](https://github.com/Avivbens/shell-config/commit/74662e6961686c9ed7bad4c2f2c0454638ba4677))


### chore

* **deps:** bump @yao-pkg/pkg to 6 on node24 ([e2b8543](https://github.com/Avivbens/shell-config/commit/e2b8543d3815015eb6e3acf39d58ea1920eaaf53))


### BREAKING CHANGES

* **deps:** shell-config needs macOS 13.5 or later, because its binaries now run on Node 24.

## [2.24.3](https://github.com/Avivbens/shell-config/compare/v2.24.2...v2.24.3) (2026-12-08)


### Bug Fixes

* **apps:** install hovrly as a cask ([d3e60d0](https://github.com/Avivbens/shell-config/commit/d3e60d0451ff7b272571bb605c3c8b2ca31441f4))
* **apps:** install node from the current lts ([0ec0fda](https://github.com/Avivbens/shell-config/commit/0ec0fda82a8695aa63b39a3d5c761f618f1bfcd3))
* **apps:** install terraform from the hashicorp tap ([0794cd8](https://github.com/Avivbens/shell-config/commit/0794cd8df5c829f91130b57de5ebb78b04080b88))
* **apps:** install tldr as tlrc ([0c8c22e](https://github.com/Avivbens/shell-config/commit/0c8c22e590d79c4e121e67aa491efc04fd558e30))
* **apps:** use the renamed gcloud-cli and vivid-app casks ([39fc1de](https://github.com/Avivbens/shell-config/commit/39fc1dee4c57d7bd5fb4c791c763bcac930c28f6))
* **assets:** accept email addresses with long domains ([ec3532b](https://github.com/Avivbens/shell-config/commit/ec3532b75b818c3ec38e72b3a1efc8db55a0e18e))
* **assets:** ask for the git signing key by its name ([accb810](https://github.com/Avivbens/shell-config/commit/accb810a1f530a965c040d064924e3c81bdaad37))
* **assets:** drop the always-auth key npm no longer reads ([113b00e](https://github.com/Avivbens/shell-config/commit/113b00e944df2b239e684aabe5b5136bf60e70c3))
* **assets:** include the git profile instead of replacing ~/.gitconfig ([6f65d1f](https://github.com/Avivbens/shell-config/commit/6f65d1f95f2c76dcd96ab7a068cacbc1df5df8e5))
* **assets:** leave blank answers out of profile files ([e13fba7](https://github.com/Avivbens/shell-config/commit/e13fba7e03ebc457c9fa3872059b949bc491054e))
* **assets:** link profile files without a shell ([af7ee3e](https://github.com/Avivbens/shell-config/commit/af7ee3ea5d3eb781467802b3b2ab25004901ed52))
* **external:** keep external names inside the registry ([dc9c4b9](https://github.com/Avivbens/shell-config/commit/dc9c4b972788b79b3f90600ebc7c544e69e95b6d))
* **info:** inject its own logger ([82dc7ef](https://github.com/Avivbens/shell-config/commit/82dc7ef30c7d6cd64ece6a28306833c4d52cf59c))
* **info:** report when the page fails to open ([c497480](https://github.com/Avivbens/shell-config/commit/c497480c4b9aa8be06b6eadb2209ea6b053c2067))
* **install:** keep running an app's steps after a brew non-error ([b59aec5](https://github.com/Avivbens/shell-config/commit/b59aec56ab71085979a4138e2940bddea0a5bfa2))
* **install:** keep sudo alive through long installs ([6593eed](https://github.com/Avivbens/shell-config/commit/6593eedda8a1dc96fee78be44c69d7fe47830f93))
* **install:** load nvm from homebrew's prefix ([6575bd5](https://github.com/Avivbens/shell-config/commit/6575bd528405a6af5e2fcd57ad07cb619e83045c))
* **install:** use a whole number of parallel installs ([3301970](https://github.com/Avivbens/shell-config/commit/3301970e73d19f424e36179162dccf6ad10e081a))

## [2.24.2](https://github.com/Avivbens/shell-config/compare/v2.24.1...v2.24.2) (2026-12-07)


### Bug Fixes

* **angular:** cache the completion script ([cc25836](https://github.com/Avivbens/shell-config/commit/cc258362a854e19c63a7e4303ef5a8505e0fb684))
* **git:** hide the email reminder's error before git is configured ([d458b1e](https://github.com/Avivbens/shell-config/commit/d458b1ec1799c924f8ae0029faa78f018e25ef3a))
* **github:** list only aliases that exist ([c49e75b](https://github.com/Avivbens/shell-config/commit/c49e75ba11574b49c00d3b9bf49399c28232496b))
* **git:** load the vscode module only when it is installed ([5d8cedf](https://github.com/Avivbens/shell-config/commit/5d8cedfb0c8a758599f7f520b8731f7b3b1fad03))
* **network:** keep watching when macOS hides the wifi name ([6970e8d](https://github.com/Avivbens/shell-config/commit/6970e8d3aa6371b9ce8c89a98579530dc0839fe7))
* **python:** drop the stale python 3.9 path and the pyenv shadow ([4bd03ff](https://github.com/Avivbens/shell-config/commit/4bd03ffee1c38b7c832b5262141f2a7bd11f2754))
* **shell:** let shell-doctor succeed when there is nothing to fix ([f9fdf6d](https://github.com/Avivbens/shell-config/commit/f9fdf6d7d91d62a30d50c3c0f5931d222472fafd))
* **shell:** load completions after homebrew's paths ([49d368e](https://github.com/Avivbens/shell-config/commit/49d368e7e0f035a654721c068857810ef10c222d))
* **shell:** register the list-on-cd hook without redefining add-zsh-hook ([31796b3](https://github.com/Avivbens/shell-config/commit/31796b32aa1b4ae87ddd2df82ddd3fc5fee3c58c))
* **shell:** stop running rosetta homebrew and a full init at startup ([a9cc3ab](https://github.com/Avivbens/shell-config/commit/a9cc3abf0ae19ee6e87b9e34dfc998aa7ad8d20d))

## [2.24.1](https://github.com/Avivbens/shell-config/compare/v2.24.0...v2.24.1) (2026-11-23)


### Bug Fixes

* **gh-stack:** rename `ghss` to `ghssb` for submit ([5c4d1a8](https://github.com/Avivbens/shell-config/commit/5c4d1a8deb15c56ee315c4b409c401e9ddf589cc))

# [2.24.0](https://github.com/Avivbens/shell-config/compare/v2.23.2...v2.24.0) (2026-11-09)


### Bug Fixes

* **apps:** add `Boring Notch` ([5a73ba4](https://github.com/Avivbens/shell-config/commit/5a73ba41cbf663173bd8f5bcbc2dcba29706bc68))
* **apps:** add `KeyboardCleanTool` ([aeaf338](https://github.com/Avivbens/shell-config/commit/aeaf33821b11424cba5481e996200a2c69edeaf2))
* **apps:** add `Pipiri` for PIP mode ([bb16b46](https://github.com/Avivbens/shell-config/commit/bb16b463317e4bba9ea86c35903a6f0da0bbb49a))
* **gh-stack:** add rebase ([05940da](https://github.com/Avivbens/shell-config/commit/05940dabeb6d3f3b5a19277df341bd382fe8ec34))
* **gh-stack:** always track upstream ([b0104e6](https://github.com/Avivbens/shell-config/commit/b0104e6ec854509797d0b9f8501cd94ccb76fb1c))
* **git:** add `gunstg` - unstage all, `gro` - rebase to origin branch ([5a5e18b](https://github.com/Avivbens/shell-config/commit/5a5e18b1e5d2acb0162bc7545d13e252a0616378))
* **worktree-stack:** better aliases, help section, better structure ([233cb64](https://github.com/Avivbens/shell-config/commit/233cb6451f94d0bbe86fa72cde07485abeb68bc1))
* **worktree:** better remove, prevent error status code ([241fbd9](https://github.com/Avivbens/shell-config/commit/241fbd976959d57c787a6c8579f37c4b3957f0af))


### Features

* **gh-stack:** support new install & aliases ([0b69242](https://github.com/Avivbens/shell-config/commit/0b692422682cf04ce1cd92000d4f2ecc73e5aa3d))

## [2.23.2](https://github.com/Avivbens/shell-config/compare/v2.23.1...v2.23.2) (2026-07-07)


### Bug Fixes

* **refresh:** drop a lot of legacy apps, update best-practices ([7c9ec1d](https://github.com/Avivbens/shell-config/commit/7c9ec1db53c32396c90d2d0d6087be8f25241aa1))

## [2.23.1](https://github.com/Avivbens/shell-config/compare/v2.23.0...v2.23.1) (2026-07-06)


### Bug Fixes

* **compatibility:** better matching of brew install target ([f20c8c9](https://github.com/Avivbens/shell-config/commit/f20c8c995487652f724e8ebd82e35fb7818cc037))
* **deps:** auto-resolve deps instead of fail ([b7dc480](https://github.com/Avivbens/shell-config/commit/b7dc4803559d1741f7f313dac9d0e032b410ad6d))
* **git-lfs:** add LFS support ([0409c68](https://github.com/Avivbens/shell-config/commit/0409c6812b3f5e7c91747c0a5abbfbbb5821bb89))
* **logs:** issues with permissions ([b8d677e](https://github.com/Avivbens/shell-config/commit/b8d677e2323c5fea08bfb5c29633f6a131a02f42))
* **mac:** add keyboard shortcut for toggle full screen ([6e582a3](https://github.com/Avivbens/shell-config/commit/6e582a3a28589146a75547d8959afbb9c51a71bd))
* **manual:** add manual flag ([dc39e25](https://github.com/Avivbens/shell-config/commit/dc39e25a740a633a870cffaa16c05e3f28970640))
* **resume:** support resume flag for install, better App Store install ([7e4569e](https://github.com/Avivbens/shell-config/commit/7e4569e0ecfe2c76a54dc56bf6423a813a931ec0))

# [2.23.0](https://github.com/Avivbens/shell-config/compare/v2.22.5...v2.23.0) (2026-07-05)


### Bug Fixes

* **apps:** replace audio transcription to on-device tool `FluidVoice` ([06079a0](https://github.com/Avivbens/shell-config/commit/06079a047052a2e564c6754a6c902988468c2c00))
* **claude:** correct Claude Code installation ([0239b49](https://github.com/Avivbens/shell-config/commit/0239b497b8ee38847893adb0354470308c34356b))
* **git:** change `cleangit` to be more conservative ([9a896df](https://github.com/Avivbens/shell-config/commit/9a896df283e7581730a62e7f3d7d218ccb6ee0d9))
* **git:** remove `grab` alias ([43941db](https://github.com/Avivbens/shell-config/commit/43941db94f68a00dfc19ae5f306778294531e1b3))
* **git:** support `gchd` for quick checkout to default branch ([2f56c62](https://github.com/Avivbens/shell-config/commit/2f56c628237cf88e77931664fd4100fa1e4e02e3))
* **git:** support default branch detection + `grm` for quick rebase ([381a576](https://github.com/Avivbens/shell-config/commit/381a5760e589d80e03163c6a02df1b37e2a24d82))
* **kubectl:** add `ktop` alias ([5935451](https://github.com/Avivbens/shell-config/commit/59354519260f6db6ea6e0eb1333c08a7ddb9b6aa))
* **rust:** include `rustup` as part of rust installation ([dd1907c](https://github.com/Avivbens/shell-config/commit/dd1907cdb0438d5f74d08da21a54f79825e002e2))
* **rust:** install via official installer - `rustup` only ([56219b3](https://github.com/Avivbens/shell-config/commit/56219b3f004c071605180fa207b0539623250eeb))
* **terminal:** add `tree` formula ([432f7d0](https://github.com/Avivbens/shell-config/commit/432f7d0768f5e8f8068cae763db05bc15aa7f5c5))


### Features

* **git-worktrees:** add git worktree aliases ([8a10907](https://github.com/Avivbens/shell-config/commit/8a10907ce501e006b8c4bf6587996f050a7b758a))
* **network:** support new `netwatch` for unstable network rejoin ([67532f1](https://github.com/Avivbens/shell-config/commit/67532f195f3a39c7c66d602b60ed8f4872456188))
* **package-managers:** add `pm_install` for auto install deps based on relevant PM ([a8e0a68](https://github.com/Avivbens/shell-config/commit/a8e0a68358bf6d8a75fe2f556a9674ae513d26b1))

## [2.22.5](https://github.com/Avivbens/shell-config/compare/v2.22.4...v2.22.5) (2026-02-18)


### Bug Fixes

* **apps:** add `Lens` as a devops app ([f1448e7](https://github.com/Avivbens/shell-config/commit/f1448e771776bf3c01a6373cdccffa051fe9e124))

## [2.22.4](https://github.com/Avivbens/shell-config/compare/v2.22.3...v2.22.4) (2026-02-14)


### Bug Fixes

* **apps:** add `Ice` instead of `Bartender 6` ([8058658](https://github.com/Avivbens/shell-config/commit/805865866873e20017fef42c57fe56393b5ceb00))

## [2.22.3](https://github.com/Avivbens/shell-config/compare/v2.22.2...v2.22.3) (2026-02-03)


### Bug Fixes

* **kubectl:** add `kubectl` shell aliases ([e604472](https://github.com/Avivbens/shell-config/commit/e604472c489fe1ff431944c0a169457afbffe553))
* **terminal:** add `Termius` as an app ([e9be649](https://github.com/Avivbens/shell-config/commit/e9be6490cf6b1b3cfa04a3649086bc19bacd7cb5))

## [2.22.2](https://github.com/Avivbens/shell-config/compare/v2.22.1...v2.22.2) (2026-01-28)


### Bug Fixes

* **git:** add new `cleangit` for speeding up Git operation in a repo ([594e5ec](https://github.com/Avivbens/shell-config/commit/594e5ec27f503c5f215f192768afc4ef7c786977))

## [2.22.1](https://github.com/Avivbens/shell-config/compare/v2.22.0...v2.22.1) (2026-01-25)


### Bug Fixes

* **kubectl:** add new module to settings ([a1ccfc8](https://github.com/Avivbens/shell-config/commit/a1ccfc898b2debecf5706041349f9899dc6413cc))

# [2.22.0](https://github.com/Avivbens/shell-config/compare/v2.21.0...v2.22.0) (2026-01-25)


### Features

* **kubectl:** add `kubectl` aliases ([4322861](https://github.com/Avivbens/shell-config/commit/43228611b3ba9786403ee7c1b8b8d04ea100ddf6))

# [2.21.0](https://github.com/Avivbens/shell-config/compare/v2.20.3...v2.21.0) (2025-08-14)


### Bug Fixes

* **media:** add `Pixelmator Pro` photo editing app ([5664b10](https://github.com/Avivbens/shell-config/commit/5664b1023d456cec3bc712f1f22422932dacd226))
* **vscode:** assign `code` with `$PATH` instead of alias ([c44e49f](https://github.com/Avivbens/shell-config/commit/c44e49ffdda15e4ae43cfb27fdce409d6aea2ac1))


### Features

* **cli-apps:** add claude and claude-squad AI CLI tools ([2154c22](https://github.com/Avivbens/shell-config/commit/2154c22956efd4f8b1c754a1048dc88b500e1043))

## [2.20.3](https://github.com/Avivbens/shell-config/compare/v2.20.2...v2.20.3) (2025-07-10)


### Bug Fixes

* **zsh:** remove `correct_all` setting ([4691113](https://github.com/Avivbens/shell-config/commit/4691113a1c30b6cdb80fa32c8d18d3cf2fe40056))

## [2.20.2](https://github.com/Avivbens/shell-config/compare/v2.20.1...v2.20.2) (2025-07-07)


### Bug Fixes

* **git:** include non-tracked files in stash ([33fae1e](https://github.com/Avivbens/shell-config/commit/33fae1ed298a8d879c9c1d75bc6f9926b7acb87b))
* **history:** keep `10_000` items in zsh history ([7781394](https://github.com/Avivbens/shell-config/commit/77813945e7f3abe53557369c21cf749c0231f104))

## [2.20.1](https://github.com/Avivbens/shell-config/compare/v2.20.0...v2.20.1) (2025-06-21)


### Bug Fixes

* **apps:** add `ffmpeg` cli tool ([156ebdc](https://github.com/Avivbens/shell-config/commit/156ebdc9276008782dedddad8a08d9a65db12721))
* **apps:** add `little-snitch` app ([d3ebeed](https://github.com/Avivbens/shell-config/commit/d3ebeedd31ab5edaf904d0ee8192420c0ceb1a58))
* **apps:** add `reminders-menubar` app ([5542e33](https://github.com/Avivbens/shell-config/commit/5542e33f8f998c7d0b002b8c5edd4d2bee0ca082))
* **python:** add shell aliases for initializing environment and installing dependencies ([935ecab](https://github.com/Avivbens/shell-config/commit/935ecab7689b4866a91432726ed291ab9d3f64d3))

# [2.20.0](https://github.com/Avivbens/shell-config/compare/v2.19.1...v2.20.0) (2025-05-16)


### Features

* **info:** add `info` command to show CLI assets - release notes, homepage, etc 🥷 ([e411ab1](https://github.com/Avivbens/shell-config/commit/e411ab1cf9e36011b5657b44c22a3b0257aaa26c))

## [2.19.1](https://github.com/Avivbens/shell-config/compare/v2.19.0...v2.19.1) (2025-05-04)


### Bug Fixes

* **apps:** add `screen-studio` as recording and editing media app ([40bb060](https://github.com/Avivbens/shell-config/commit/40bb06006ced2983a6ab8068f242eec0a07b9cc4))
* **git:** add `gbn` as an alias for getting the current branch name ([0ea4aa5](https://github.com/Avivbens/shell-config/commit/0ea4aa5255eb72f85abec16ba13868ff47e262f2))

# [2.19.0](https://github.com/Avivbens/shell-config/compare/v2.18.30...v2.19.0) (2025-04-13)


### Bug Fixes

* **apps:** setup fallback `brow install` for cli apps ([0bd6771](https://github.com/Avivbens/shell-config/commit/0bd67715afca46e7646b3e42115ff8b1fb4f1323))
* **brew:** force alias for new `brew` path, load nvm from legacy `brow` in case exists ([a24f313](https://github.com/Avivbens/shell-config/commit/a24f31354dc4e94ab7623f48301e6f5074284639))
* **cli-apps:** add `colima` as Docker default ([6013ad1](https://github.com/Avivbens/shell-config/commit/6013ad114aa080728b4948ddc9fdd586f25c2945))
* **install:** increase retries times, add jitter for locked brew file, decrease parallel default count to 5 max ([1123f5d](https://github.com/Avivbens/shell-config/commit/1123f5d3b807be6c983da4b667f4db7bd868378e))
* setup `brew` executable path for `brew` commands ([235ba3d](https://github.com/Avivbens/shell-config/commit/235ba3d434ba882005cc5ad05b451260be9634a0))


### Features

* **cli:** support `MAX_OLD_SPACE_SIZE` when packing, allow more memory for the CLI ([48ddb76](https://github.com/Avivbens/shell-config/commit/48ddb76d9401416b1d99fe6563a40bc3a03b2a4e))

## [2.18.30](https://github.com/Avivbens/shell-config/compare/v2.18.29...v2.18.30) (2025-04-13)


### Bug Fixes

* add debug logs for installing brew & brow ([5353b72](https://github.com/Avivbens/shell-config/commit/5353b72c49fc938e224847353a7ae96b949ccd19))

## [2.18.29](https://github.com/Avivbens/shell-config/compare/v2.18.28...v2.18.29) (2025-04-13)


### Bug Fixes

* change Node.js default version to `22.14.0` ([b710d46](https://github.com/Avivbens/shell-config/commit/b710d46e2267be484bbb6b1479b6035969af1c33))

## [2.18.28](https://github.com/Avivbens/shell-config/compare/v2.18.27...v2.18.28) (2025-04-12)


### Bug Fixes

* **cli-apps:** add `pnpm` package manager ([ba76f40](https://github.com/Avivbens/shell-config/commit/ba76f40fc55c42ecdca472a67ed053d2c01cfb13))

## [2.18.27](https://github.com/Avivbens/shell-config/compare/v2.18.26...v2.18.27) (2025-04-12)


### Bug Fixes

* **cli-apps:** add `rust` and `go` CLIs ([98d1565](https://github.com/Avivbens/shell-config/commit/98d1565da519398cb5ca8cf7367291919ba2560e))

## [2.18.26](https://github.com/Avivbens/shell-config/compare/v2.18.25...v2.18.26) (2025-04-10)


### Bug Fixes

* **cli-apps:** add `yarn` ([cdb36b2](https://github.com/Avivbens/shell-config/commit/cdb36b2b13cef59dfbc80904b717562f6c838a12))

## [2.18.25](https://github.com/Avivbens/shell-config/compare/v2.18.24...v2.18.25) (2025-04-10)


### Bug Fixes

* `yt-dlp` from cask to formula ([5542dba](https://github.com/Avivbens/shell-config/commit/5542dba688ac42ba5876c1eccdfa115c4fa0c9c4))
* **apps:** add `ChatGPT` and `WebCatalog` ([7485f07](https://github.com/Avivbens/shell-config/commit/7485f07190ee2d6cf12be22ded0257878c50a5a6))

## [2.18.24](https://github.com/Avivbens/shell-config/compare/v2.18.23...v2.18.24) (2025-04-08)


### Bug Fixes

* **npm:** add `tsx` as a package ([77423dd](https://github.com/Avivbens/shell-config/commit/77423ddab7cb0a2fff5bdb36a3386665ef6151e6))
* **npm:** remove old global packages ([a762547](https://github.com/Avivbens/shell-config/commit/a7625476910a030df15d0815819e4f8b92439509))

## [2.18.23](https://github.com/Avivbens/shell-config/compare/v2.18.22...v2.18.23) (2025-03-28)


### Bug Fixes

* **apps:** description of `SuperWhisper` ([018da10](https://github.com/Avivbens/shell-config/commit/018da10a1ab4d0596c630a3cfcaf1d51618a0577))

## [2.18.22](https://github.com/Avivbens/shell-config/compare/v2.18.21...v2.18.22) (2025-03-28)


### Bug Fixes

* add `ai` tag for relevance apps ([1852eb6](https://github.com/Avivbens/shell-config/commit/1852eb6a60f41ae7dd80d4cc28896b4a7c00b75a))
* **apps:** support `SuperWhisper` ([e30bd2a](https://github.com/Avivbens/shell-config/commit/e30bd2a08e4c423492221bc4090c97bf590956f0))
* remove `Dash` and `Grammarly` ([4103dc6](https://github.com/Avivbens/shell-config/commit/4103dc6f93708ea3485e5a5f3ce22d78dc9d2bf5))

## [2.18.21](https://github.com/Avivbens/shell-config/compare/v2.18.20...v2.18.21) (2025-02-22)


### Bug Fixes

* **mac:** support `keyboard hold to repeat` ([b36c89f](https://github.com/Avivbens/shell-config/commit/b36c89f1cd61b88f6fd690d7f792bb11d96c431d))

## [2.18.20](https://github.com/Avivbens/shell-config/compare/v2.18.19...v2.18.20) (2025-02-15)


### Bug Fixes

* **apps:** support `cupcat` application ([f833d16](https://github.com/Avivbens/shell-config/commit/f833d168cef9c938892e1d47ebbdb9cffde46c46))

## [2.18.19](https://github.com/Avivbens/shell-config/compare/v2.18.18...v2.18.19) (2025-01-24)


### Bug Fixes

* **apps:** add `Hyperduck` app ([6d77af1](https://github.com/Avivbens/shell-config/commit/6d77af16fdd3f8c09a7260f01311e406b5990532))
* drop `clop` cask app ([f0a372d](https://github.com/Avivbens/shell-config/commit/f0a372dc8f4c97daa0fc27295594368c790eecbb))
* **git:** support `prune` alias for git ([c27dfe2](https://github.com/Avivbens/shell-config/commit/c27dfe241ead7b302c09272ea32fa838916a30f8))
* support `Clop`, `MeetingBar` and `AppCleaner` ([ad99971](https://github.com/Avivbens/shell-config/commit/ad999710888dec7f51799e0d8d17620c2909dcde))
* **terminal:** support `eza`, add that as `ll` alias if exists ([f1472ff](https://github.com/Avivbens/shell-config/commit/f1472ff6d1eb4f682ef4ba25e9041d7cf13161ea))

## [2.18.18](https://github.com/Avivbens/shell-config/compare/v2.18.17...v2.18.18) (2024-12-18)


### Bug Fixes

* add `ts-prune` package 🥷 ([ee2357c](https://github.com/Avivbens/shell-config/commit/ee2357c5478af2e6dd49f6921bc41b9fa2bab939))
* **git:** add aliases for `git stash` ([742541a](https://github.com/Avivbens/shell-config/commit/742541a5393a8ea5ea1ec78cb44878d26e8bbcd2))

## [2.18.17](https://github.com/Avivbens/shell-config/compare/v2.18.16...v2.18.17) (2024-11-16)


### Bug Fixes

* support `cd` history, use `dirs -v` ([bdc37bc](https://github.com/Avivbens/shell-config/commit/bdc37bc5e1a52b7e4559fca187faa0d3594139e4))

## [2.18.16](https://github.com/Avivbens/shell-config/compare/v2.18.15...v2.18.16) (2024-11-06)


### Bug Fixes

* add `yt-dlp` tool ([bbc9167](https://github.com/Avivbens/shell-config/commit/bbc916737791e06d203f2fd1803d43147552aaa0))

## [2.18.15](https://github.com/Avivbens/shell-config/compare/v2.18.14...v2.18.15) (2024-08-21)


### Bug Fixes

* add `pubip` command - find your public IP ([b284e62](https://github.com/Avivbens/shell-config/commit/b284e627d376c7594f1ecff0899e176320fbc866))
* support network shell module ([32dccbf](https://github.com/Avivbens/shell-config/commit/32dccbf1310acfd525da10dbacbc1937f93ee6bf))

## [2.18.14](https://github.com/Avivbens/shell-config/compare/v2.18.13...v2.18.14) (2024-07-24)


### Bug Fixes

* **apps:** add `IINA` and `Folder Hub` ([b591e32](https://github.com/Avivbens/shell-config/commit/b591e328c1bf0e51a760be97ac169137e32e2c49))
* **git:** remove autoSetupRemote from git extends - can be set up via `shell-config install` ([aac7884](https://github.com/Avivbens/shell-config/commit/aac78844d866f1f60bf680f499f5546420a5ef3a))
* **redis:** return to original directory after using redis-server ([40ade8e](https://github.com/Avivbens/shell-config/commit/40ade8ef1df1e03f8802b44a9faef1c30512fc2a))

## [2.18.13](https://github.com/Avivbens/shell-config/compare/v2.18.12...v2.18.13) (2024-07-01)


### Bug Fixes

* **apps:** add `fd` tool ([46b1fa9](https://github.com/Avivbens/shell-config/commit/46b1fa99f6b3cdbdca2d6817213dbc5e801832f3))
* **git:** setup disable SSL commmand as global ([a0966a3](https://github.com/Avivbens/shell-config/commit/a0966a3472e14fd2a002b9ccdd29913e09c16e7f))
* **ides:** add `IntelliJ IDEA`, set all IntelliJ IDEs to be by default with `brew` ([2d22549](https://github.com/Avivbens/shell-config/commit/2d2254942ef077947274c61f886026811431dd5b))

## [2.18.12](https://github.com/Avivbens/shell-config/compare/v2.18.11...v2.18.12) (2024-06-07)


### Bug Fixes

* remove deprecated npm libs ([1f442c7](https://github.com/Avivbens/shell-config/commit/1f442c7d9fb5914cc41c79e6a11632b7c6404e3d))

## [2.18.11](https://github.com/Avivbens/shell-config/compare/v2.18.10...v2.18.11) (2024-06-06)


### Bug Fixes

* reduce compression of zip file, fix CI pack ([e4b5b56](https://github.com/Avivbens/shell-config/commit/e4b5b56c992bd9a161ed4dc320e86332a50fd4db))

## [2.18.10](https://github.com/Avivbens/shell-config/compare/v2.18.9...v2.18.10) (2024-06-06)


### Bug Fixes

* **apps:** `BetterSnapTool` => `BetterTouchTool`, support `AlDente` ([ecb63a1](https://github.com/Avivbens/shell-config/commit/ecb63a1d0dddc3ef58f2fe8539e8195ed4c2e98a))
* **apps:** support `Macs Fan Control` 🚀 ([3760b99](https://github.com/Avivbens/shell-config/commit/3760b9913501d3e86d9d7a3a4b106601a0f48a92))
* **node:** `package_name` command also return package name & copy it ([12bd953](https://github.com/Avivbens/shell-config/commit/12bd953b3fb38d558ab162b567aa7d2440df3f4e))
* **node:** `package_name` raw output ([87972a3](https://github.com/Avivbens/shell-config/commit/87972a3c049481066e4ba141540da57accc16277))
* **redis:** call `redis-server` directly ([bbcf027](https://github.com/Avivbens/shell-config/commit/bbcf0275ae1b8dcad77612ade1fd89e1b1b6c898))

## [2.18.9](https://github.com/Avivbens/shell-config/compare/v2.18.8...v2.18.9) (2024-05-27)


### Bug Fixes

* **git:** better git addons, `Disable SSL` and use `osxkeychain` for creds ([4cad547](https://github.com/Avivbens/shell-config/commit/4cad547608731801b2498c24817a1e5a8adf02a9))
* **node:** support `package_name` command for getting currnet WD package name ✨ ([4e7d5db](https://github.com/Avivbens/shell-config/commit/4e7d5dbe8b21cfc67e0f53cfe4a60eaad1604766))

## [2.18.8](https://github.com/Avivbens/shell-config/compare/v2.18.7...v2.18.8) (2024-05-20)


### Bug Fixes

* **apps:** fallback commands for terminal apps 🔨 ([6cb252e](https://github.com/Avivbens/shell-config/commit/6cb252ecdc7f02ca2a1be3129ab8d04addefd00f))
* **logs:** better logs, including package version ([1ea92c2](https://github.com/Avivbens/shell-config/commit/1ea92c239d96f4e3cf24b8ce1b2fbb9610d7044b))
* **utils:** support `wait_for_input` ([8780aea](https://github.com/Avivbens/shell-config/commit/8780aeaa528ab2c1ba94fc72e6b9ea2d23b1c09c))
* **zsh:** reduce bootstrap time `~2100` => `~1600` 🚀 ([fb46ee4](https://github.com/Avivbens/shell-config/commit/fb46ee44880248b1484f6f403c777be8fb1e10fb))

## [2.18.7](https://github.com/Avivbens/shell-config/compare/v2.18.6...v2.18.7) (2024-05-15)


### Bug Fixes

* **apps:** support `TL;DR`, fix `mcfly` view home ([a562edb](https://github.com/Avivbens/shell-config/commit/a562edb992930e037383e1698e8c989d232d16af))

## [2.18.6](https://github.com/Avivbens/shell-config/compare/v2.18.5...v2.18.6) (2024-05-14)


### Bug Fixes

* **install:** show `paid` and `deps` mechanism ([d5b4df7](https://github.com/Avivbens/shell-config/commit/d5b4df73ea75e8dfd8963242d37384620b687567))

## [2.18.5](https://github.com/Avivbens/shell-config/compare/v2.18.4...v2.18.5) (2024-05-14)


### Bug Fixes

* **apps:** add `ncdu` and `entr` ([4c05b18](https://github.com/Avivbens/shell-config/commit/4c05b18bda60d80a7bdb3d9d87604c23f780778e))
* **install:** group titles border, menu box disappear, handle more terminal sizes ([4a5a1c2](https://github.com/Avivbens/shell-config/commit/4a5a1c2e9fdb20854c19549e299c3036cd391ae8))

## [2.18.4](https://github.com/Avivbens/shell-config/compare/v2.18.3...v2.18.4) (2024-05-13)


### Bug Fixes

* **apps:** `mcfly` under the root repo of `HomeBrew` ([0e3517f](https://github.com/Avivbens/shell-config/commit/0e3517f017a8b9af14c51f3206cbe2452eb6bc00))

## [2.18.3](https://github.com/Avivbens/shell-config/compare/v2.18.2...v2.18.3) (2024-05-11)


### Bug Fixes

* **install-command:** better menu bar, responsive install list 🎉 ([bb2a042](https://github.com/Avivbens/shell-config/commit/bb2a04250b397ac2081cb5b3f951de9e645fbbc2))

## [2.18.2](https://github.com/Avivbens/shell-config/compare/v2.18.1...v2.18.2) (2024-05-10)


### Bug Fixes

* **apps:** remove `fig` - sunset ([f3dee3d](https://github.com/Avivbens/shell-config/commit/f3dee3d0af55b642653502ee7510b3ab3932a08a))

## [2.18.1](https://github.com/Avivbens/shell-config/compare/v2.18.0...v2.18.1) (2024-05-10)


### Bug Fixes

* **logger:** drop usage of all `Logger.setContext` - use `InjectLogger` ([ce205b1](https://github.com/Avivbens/shell-config/commit/ce205b1facb10f12ffa9ddcb2a8060517c3467dd))

# [2.18.0](https://github.com/Avivbens/shell-config/compare/v2.17.3...v2.18.0) (2024-05-10)


### Bug Fixes

* **apps:** add proper docs URL to all apps 🎉 ([3b0e57c](https://github.com/Avivbens/shell-config/commit/3b0e57c1c81bd0d1cdad88dfce3d89908ebef2bd))
* **git:** support `credentials helper` cache ([29b7290](https://github.com/Avivbens/shell-config/commit/29b7290a033a026377e6971e484b88fa0c5d91cb))


### Features

* **install-command:** support open documentation links with `o` key 🚀 ([5fcc950](https://github.com/Avivbens/shell-config/commit/5fcc950f96e807fe56cd55bfd6f5f1d71d751e3b))

## [2.17.3](https://github.com/Avivbens/shell-config/compare/v2.17.2...v2.17.3) (2024-05-10)


### Bug Fixes

* **apps:** support `smartmontools` for MacOS ([5aefd46](https://github.com/Avivbens/shell-config/commit/5aefd46cb6ed47791efaeeaed5bfc5c09c47e9cb))
* **git:** add flag `--ahead-behind` for `git status` ([65cb1a6](https://github.com/Avivbens/shell-config/commit/65cb1a652e316cfdab27ae4893fe41f87c190b0b))

## [2.17.2](https://github.com/Avivbens/shell-config/compare/v2.17.1...v2.17.2) (2024-05-06)


### Bug Fixes

* **apps:** `cost-of-modules` node package ([54a133a](https://github.com/Avivbens/shell-config/commit/54a133a862f7a5915b32d4c9ffba4cb2d2bde25b))

## [2.17.1](https://github.com/Avivbens/shell-config/compare/v2.17.0...v2.17.1) (2024-05-04)


### Bug Fixes

* **install:** better `parallel` sudo required message ([6dfe9cd](https://github.com/Avivbens/shell-config/commit/6dfe9cd1544caeca7772d443a8f9570027836f51))

# [2.17.0](https://github.com/Avivbens/shell-config/compare/v2.16.1...v2.17.0) (2024-05-04)


### Bug Fixes

* add retry for failed tasks ([701bc1b](https://github.com/Avivbens/shell-config/commit/701bc1bd56fd12ad3102fedf19b8921a1aa85680))
* **install:** better error handling for installing apps ([b1a561e](https://github.com/Avivbens/shell-config/commit/b1a561e292a25a16f375641ab2b734f2712add6b))


### Features

* support `parallelCount` set parallel count, suppot `first` property to install before all others ([0d117b5](https://github.com/Avivbens/shell-config/commit/0d117b50c8beb41867c451040df0098c40624d11))

## [2.16.1](https://github.com/Avivbens/shell-config/compare/v2.16.0...v2.16.1) (2024-05-04)


### Bug Fixes

* **apps:** support `Git autoSetupRemote` ([b0a17b0](https://github.com/Avivbens/shell-config/commit/b0a17b01c4efe429c68e3193bdeb6088e3a41ae1))

# [2.16.0](https://github.com/Avivbens/shell-config/compare/v2.15.0...v2.16.0) (2024-05-04)


### Bug Fixes

* **apps:** `pip` installation issue - `error: externally-managed-environment` ([07c5a79](https://github.com/Avivbens/shell-config/commit/07c5a7904552846798aebbd9ae3b91579c3f1eef))
* **apps:** fallback for `Intel` chip apps, dependencies of `git` ([5676cb5](https://github.com/Avivbens/shell-config/commit/5676cb5e6948bcd9551dee13f5e7a274374cb45c))
* **apps:** resolve deprecated `Grammarly`, move `telegram-desktop` => `telegram` ([fdc0312](https://github.com/Avivbens/shell-config/commit/fdc03127a553fc6b723cf17d9cd7bc0a4cb9538f))
* **apps:** support legacy `WhatsApp` app ([6aed381](https://github.com/Avivbens/shell-config/commit/6aed381a391203f3635b858e978c4c416bd80e6b))
* **deps:** drop `legacy-peer-deps` - `override` to CommonJS packages 🎉 ([d77c867](https://github.com/Avivbens/shell-config/commit/d77c86750e3f8a59e2770e0a7b25d3868bdb454c))


### Features

* support `parallel` installation mode 🚀 ([5842931](https://github.com/Avivbens/shell-config/commit/584293160bc35b5b6e38bdc1324465893ae5de65))

# [2.15.0](https://github.com/Avivbens/shell-config/compare/v2.14.6...v2.15.0) (2024-05-02)


### Bug Fixes

* add `password needed` label for all related apps ([9a414cc](https://github.com/Avivbens/shell-config/commit/9a414cc6643a3f467455792da87d6c34018c43a9))
* **git-extends:** support for both `branch all` and `branch` ([7089f11](https://github.com/Avivbens/shell-config/commit/7089f115d890066d030f51bcab0ea5d9ed5a2703))


### Features

* **apps:** support `Sudo with Touch ID` feature ([9e3f167](https://github.com/Avivbens/shell-config/commit/9e3f167fb9f219ba0b17166e67b842817ffdc983))

## [2.14.6](https://github.com/Avivbens/shell-config/compare/v2.14.5...v2.14.6) (2024-04-25)


### Bug Fixes

* **apps:** add `Hovrly` ([f540cdb](https://github.com/Avivbens/shell-config/commit/f540cdb0ae54897b476f3458ffc89cb46a746f90))

## [2.14.5](https://github.com/Avivbens/shell-config/compare/v2.14.4...v2.14.5) (2024-04-24)


### Bug Fixes

* **apps:** support `Unplug Alarm` and `Radio Silence` ([259661f](https://github.com/Avivbens/shell-config/commit/259661faf0c1f0c2c07e260c5f8538e2ab8bdb2a))

## [2.14.4](https://github.com/Avivbens/shell-config/compare/v2.14.3...v2.14.4) (2024-04-24)


### Bug Fixes

* **apps:** support `zoxide` and `bat` ([2424b81](https://github.com/Avivbens/shell-config/commit/2424b8103503132c726ae80599e86855878291be))

## [2.14.3](https://github.com/Avivbens/shell-config/compare/v2.14.2...v2.14.3) (2024-04-24)


### Bug Fixes

* support git `ReReRe` install option ([40d17e3](https://github.com/Avivbens/shell-config/commit/40d17e3b2f755bcfeccda5f5e21979f5d384029b))

## [2.14.2](https://github.com/Avivbens/shell-config/compare/v2.14.1...v2.14.2) (2024-04-23)


### Bug Fixes

* **apps:** add media group, add `Downie`, `Rocket` and `Dropover` ([17790af](https://github.com/Avivbens/shell-config/commit/17790af9d36e25b8f8312197f34cb910776d3388))

## [2.14.1](https://github.com/Avivbens/shell-config/compare/v2.14.0...v2.14.1) (2024-04-22)


### Bug Fixes

* **profiles:** change `devops` to be dependent on `engineering`, fix `web` <=> `node` ([afa60c3](https://github.com/Avivbens/shell-config/commit/afa60c3ed43756257769bb266dced54f12be0879))

# [2.14.0](https://github.com/Avivbens/shell-config/compare/v2.13.1...v2.14.0) (2024-04-22)


### Bug Fixes

* add paid label for paid apps ([54d7bd0](https://github.com/Avivbens/shell-config/commit/54d7bd05db24bec5afe90f898302214ba3342849))
* **apps:** add `TextSniper` and `Pycharm` ([73903cb](https://github.com/Avivbens/shell-config/commit/73903cbf84dd45745b4b24e213b319535b834479))


### Features

* support `NON-PAID` option to exclude all paid apps selections ([0bed54e](https://github.com/Avivbens/shell-config/commit/0bed54e2e23b6dfd3d009926f0018f01dd80e965))
* support more `profile tags`, drop unused node packages, change tags system - support tags dependencies ([4a7a3a4](https://github.com/Avivbens/shell-config/commit/4a7a3a4d2981533d4a5b52eeae7b3939a665f978))

## [2.13.1](https://github.com/Avivbens/shell-config/compare/v2.13.0...v2.13.1) (2024-04-22)


### Bug Fixes

* **app:** support `TinkerTool` app ([6ef56e8](https://github.com/Avivbens/shell-config/commit/6ef56e81d20b7a93414c3a738b7f85ae8042c482))

# [2.13.0](https://github.com/Avivbens/shell-config/compare/v2.12.0...v2.13.0) (2024-04-22)


### Bug Fixes

* **apps:** add `App Store` apps collection ([b080b26](https://github.com/Avivbens/shell-config/commit/b080b261dc94d742eac6d32c7aae7682668c961a))


### Features

* support open installation page on `App Store` apps within `shell-config` ([749bfdd](https://github.com/Avivbens/shell-config/commit/749bfdd2f40f9b36ac0d2794b765a2c7d8a1cec1))

# [2.12.0](https://github.com/Avivbens/shell-config/compare/v2.11.9...v2.12.0) (2024-04-21)


### Features

* support `GitHub CLI` terminal app, aliases and functions ([6916109](https://github.com/Avivbens/shell-config/commit/69161097ccab40309e577bcaa21c497fd209589c))

## [2.11.9](https://github.com/Avivbens/shell-config/compare/v2.11.8...v2.11.9) (2024-04-20)


### Bug Fixes

* drop unused aliases, use `local` in all shell functions ([68841fd](https://github.com/Avivbens/shell-config/commit/68841fdbdc87da6e6d44e8e81952061fa2b906e7))
* **load-time:** improve by `600` milliseconds 🚀 ([c33beb3](https://github.com/Avivbens/shell-config/commit/c33beb30acdd2aaa8f790aeb233d72c9278d42f5))
* **logs:** drop all logs for loaded modules ([8f89a8a](https://github.com/Avivbens/shell-config/commit/8f89a8ac52164f3f2a42bcb3a2de0ed265eb4e59))
* split `ZSH Terminal Syntax` packages ([08511ba](https://github.com/Avivbens/shell-config/commit/08511ba3c8f07dd572285870d01bdd8fd032182f))

## [2.11.8](https://github.com/Avivbens/shell-config/compare/v2.11.7...v2.11.8) (2024-04-18)


### Bug Fixes

* **deps:** bump up all deps, migrate to `lint-staged` ([b5c1391](https://github.com/Avivbens/shell-config/commit/b5c139141a2acba9ffc495db094c7529f8b53d19))

### [2.11.7](https://github.com/Avivbens/shell-config/compare/v2.11.6...v2.11.7) (2024-04-15)

### Bug Fixes

-   rebase with VSCode command ([5e5aa96](https://github.com/Avivbens/shell-config/commit/5e5aa96e32564bd8506791693b81b6e2e242cdaa))

### [2.11.6](https://github.com/Avivbens/shell-config/compare/v2.11.5...v2.11.6) (2024-04-13)

### Bug Fixes

-   better `shell-doctor` command ([91394df](https://github.com/Avivbens/shell-config/commit/91394df5c1b70c39bb5dec24de7739638db82117))

### [2.11.5](https://github.com/Avivbens/shell-config/compare/v2.11.4...v2.11.5) (2024-04-13)

### Bug Fixes

-   add `insecure` flag to all cURL fix SSL block download, change docs to support that ([5fa2de8](https://github.com/Avivbens/shell-config/commit/5fa2de85e033a1b4ff72765db0faa2a0a78db077))
-   compinit issues ([75e8619](https://github.com/Avivbens/shell-config/commit/75e8619f31264ccbeca3ade8868aa23b9f0f08d1))

### [2.11.4](https://github.com/Avivbens/shell-config/compare/v2.11.3...v2.11.4) (2024-04-13)

### Bug Fixes

-   support `sizeof` alias ([b5f0337](https://github.com/Avivbens/shell-config/commit/b5f033761651266cd84e662d07def60b687244ec))

### [2.11.3](https://github.com/Avivbens/shell-config/compare/v2.11.2...v2.11.3) (2024-04-02)

### Bug Fixes

-   bump-up to node 20, add readme section for error handling `Cannot find module` ([484434a](https://github.com/Avivbens/shell-config/commit/484434a70013dab71e95aac7112ef29de4b6f5d5))

### [2.11.2](https://github.com/Avivbens/shell-config/compare/v2.11.1...v2.11.2) (2024-04-02)

### Bug Fixes

-   add `compaudit` handler for doctor ([d4d1d00](https://github.com/Avivbens/shell-config/commit/d4d1d009255fc6d6cae5d59d5f33e38d8047eb8d))

### [2.11.1](https://github.com/Avivbens/shell-config/compare/v2.11.0...v2.11.1) (2024-04-02)

### Bug Fixes

-   `pkg` deprecated => `@yao-pkg/pkg` ([99dafc5](https://github.com/Avivbens/shell-config/commit/99dafc5a725d21ad7e112f44c568b5b2ba974f5a))

## [2.11.0](https://github.com/Avivbens/shell-config/compare/v2.10.1...v2.11.0) (2024-04-02)

### Features

-   add Vivid and MonitorControl ([adcc123](https://github.com/Avivbens/shell-config/commit/adcc123857e5773822f7032f7b73372c9f818312))
-   re-organize all groups for `install` command ([46dc372](https://github.com/Avivbens/shell-config/commit/46dc372fb18fce7b0e196ae580bc566850f38a37))

### [2.10.1](https://github.com/Avivbens/shell-config/compare/v2.10.0...v2.10.1) (2024-03-10)

### Bug Fixes

-   compinit only for `zsh-completions` exists ([1574ee5](https://github.com/Avivbens/shell-config/commit/1574ee5e8cb5d0585c1052c39a1e294c3bf6811b))

## [2.10.0](https://github.com/Avivbens/shell-config/compare/v2.9.2...v2.10.0) (2024-03-03)

### Features

-   support `theme` shell module for all colors setup ([c6161fc](https://github.com/Avivbens/shell-config/commit/c6161fc7349362979f3e41c824b4baf7da6ddee9))

### Bug Fixes

-   add dpdm as nodejs package ([3a72511](https://github.com/Avivbens/shell-config/commit/3a72511a5cc6ce6e5634d1b5289bd347e46af5bd))
-   support zsh colors and autocomplete by brew ([5a6f6b3](https://github.com/Avivbens/shell-config/commit/5a6f6b30525cc4a703a23f401ff9cf3d39dce2e5))

### [2.9.2](https://github.com/Avivbens/shell-config/compare/v2.9.1...v2.9.2) (2024-02-21)

### Bug Fixes

-   setup nodejs default version to 18.19.1 - EOL for nodejs 16 ([4c144d6](https://github.com/Avivbens/shell-config/commit/4c144d62804f050badc478102a03d9d4c92c053b))

### [2.9.1](https://github.com/Avivbens/shell-config/compare/v2.9.0...v2.9.1) (2024-02-20)

### Bug Fixes

-   homebrew setup on root (both arch64 and native brew) ([aa65eb1](https://github.com/Avivbens/shell-config/commit/aa65eb11cb2bfdf114d736fa19dc890057086f33))

## [2.9.0](https://github.com/Avivbens/shell-config/compare/v2.8.5...v2.9.0) (2024-01-26)

### Features

-   support git log better padding with less ([ab024ff](https://github.com/Avivbens/shell-config/commit/ab024ffcbaa40bc355b7157cda1727cea78a5344))
-   support vscode shell module ([5f2b932](https://github.com/Avivbens/shell-config/commit/5f2b9324ebdaaa7a82ca396b80b3ac0455bf5ab4))

### Bug Fixes

-   add subler as an app ([0cd0ad6](https://github.com/Avivbens/shell-config/commit/0cd0ad67f6f42ac2202262ff577e6eb5dce50e69))
-   bump up deps ([4e8ccb9](https://github.com/Avivbens/shell-config/commit/4e8ccb92b7a68d9dac4c9f165d3035a1f45d306f))
-   page size for install command ([5075eae](https://github.com/Avivbens/shell-config/commit/5075eaec3a9612bfa85ed29db75702c5d692f98b))

### 2.8.5 (2024-01-07)

### Bug Fixes

-   add vall commad for opening vscode for all sub-directories ([9477dbe](https://github.com/Avivbens/shell-config/commit/9477dbede78c251628723eead983b29dfc65204b))

### 2.8.4 (2024-01-06)

### Bug Fixes

-   failing to install google-cloud-sdk for apple silicon chip ([2d9cf38](https://github.com/Avivbens/shell-config/commit/2d9cf38795cbcb975d0c44cbddf7b173a810c7d6))

### 2.8.3 (2024-01-02)

### Bug Fixes

-   workflow for release ([dab9fd7](https://github.com/Avivbens/shell-config/commit/dab9fd79b154826a3e3bc4294de4bf8ce13a12b0))

### 2.8.2 (2023-12-01)

### Bug Fixes

-   support btop terminal app ([#46](https://github.com/Avivbens/shell-config/issues/46)) ([f144c8c](https://github.com/Avivbens/shell-config/commit/f144c8cd577a00f896c824794357b062433b9524))

### 2.8.1 (2023-11-28)

### Bug Fixes

-   add kubectx support ([#45](https://github.com/Avivbens/shell-config/issues/45)) ([17c2fab](https://github.com/Avivbens/shell-config/commit/17c2fabad4da679316e201a8176fca8ae11c01f3))

## 2.8.0 (2023-11-07)

### Features

-   support devops features, fix: node & google-cloud sdk issues ([#44](https://github.com/Avivbens/shell-config/issues/44)) ([edf3bac](https://github.com/Avivbens/shell-config/commit/edf3bac0ed30486ff080c99ec3c88e5047ecc313)), closes [#43](https://github.com/Avivbens/shell-config/issues/43)

### 2.7.3 (2023-09-25)

### Bug Fixes

-   un-triggered commands over the terminal ([1c53a10](https://github.com/Avivbens/shell-config/commit/1c53a1052dbf84ef7bf94fadcd42e6966b645bda))

### 2.7.2 (2023-09-25)

### Bug Fixes

-   non-execution of terminal scripts ([216aed0](https://github.com/Avivbens/shell-config/commit/216aed074d201242d0231c2ef83abc4e6191293e))

### 2.7.1 (2023-09-25)

### Bug Fixes

-   update command load of the init-script ([94ae839](https://github.com/Avivbens/shell-config/commit/94ae839ba2e7769c10ef0f1c5ebec64390239e98))

## 2.7.0 (2023-09-25)

### Features

-   support multiple architectures ([#42](https://github.com/Avivbens/shell-config/issues/42)) ([c17650d](https://github.com/Avivbens/shell-config/commit/c17650d095c68cfa8a72692d8162df2a3682b41d))

### 2.6.8 (2023-09-11)

### Bug Fixes

-   another-redis-desktop-manager command with quotes ([5ea121e](https://github.com/Avivbens/shell-config/commit/5ea121e006e1f9c6c277f8d4b5b9e932b37efebb))

### 2.6.7 (2023-09-11)

### Bug Fixes

-   compinit load with autoload to fix completion for all macs ([de17543](https://github.com/Avivbens/shell-config/commit/de175439762f6852875dd94222465327e219cb4d))

### 2.6.6 (2023-09-10)

### Bug Fixes

-   better auto-doctor in less time, handle recursive permissions issues ([106b2a1](https://github.com/Avivbens/shell-config/commit/106b2a1413643a1fc5d8d84e8fd113c7ec7075f4))

### 2.6.5 (2023-09-10)

### Bug Fixes

-   auto-doctor if shell-config directory does not have permissions ([26e99f7](https://github.com/Avivbens/shell-config/commit/26e99f7f2005bc38e05ce7422d44c9b1ee6a6c9e))

### 2.6.4 (2023-09-10)

### Bug Fixes

-   shell-doctor entry point command ([a9354d1](https://github.com/Avivbens/shell-config/commit/a9354d1203abcb58a803a5b21c713906667032e1))

### 2.6.3 (2023-09-10)

### Bug Fixes

-   change files permissions mode to 770 ([2f7fe06](https://github.com/Avivbens/shell-config/commit/2f7fe06e4ca508a629a0c934ccad7c85b31e4ea4))

### 2.6.2 (2023-09-09)

### Bug Fixes

-   another-redis-desktop-manager command spaces escapes ([614c556](https://github.com/Avivbens/shell-config/commit/614c5569c4e4d463dcf3d4bcfa2070f883bf966f))

### 2.6.1 (2023-09-09)

### Bug Fixes

-   another-redis-desktop-manager command spaces escapes ([0349259](https://github.com/Avivbens/shell-config/commit/03492593879dcd27ef6dede7e9bc12cb39bd9aca))

## 2.6.0 (2023-09-09)

### Features

-   support shell command current state by current files config ([#41](https://github.com/Avivbens/shell-config/issues/41)) ([4465e2b](https://github.com/Avivbens/shell-config/commit/4465e2b961a4d2a90d59824f793035ece98072a7))

### 2.5.1 (2023-09-08)

### Bug Fixes

-   remove tags off a few items ([90a2c09](https://github.com/Avivbens/shell-config/commit/90a2c09872db2c27f6bb652c4eaf28638988de9d))

## 2.5.0 (2023-09-08)

### Features

-   support user tags to setup default values ([#40](https://github.com/Avivbens/shell-config/issues/40)) ([2ceeb3e](https://github.com/Avivbens/shell-config/commit/2ceeb3e947ed70d083e9d215b504ffc81948fe79))

### 2.4.3 (2023-09-07)

### Bug Fixes

-   duplicates over entry point ([04268c7](https://github.com/Avivbens/shell-config/commit/04268c742e1957d0f14c457046b2f04df47cab76))

### 2.4.2 (2023-09-07)

### Bug Fixes

-   unpack files with admin permission mode ([effab19](https://github.com/Avivbens/shell-config/commit/effab19caf1e6319877ed9630249e04ff40caaab))

### 2.4.1 (2023-09-07)

### Bug Fixes

-   support instance id as part of logger ([60bf988](https://github.com/Avivbens/shell-config/commit/60bf988c246d4992c520b1bcb4928d92698a911d))

## 2.4.0 (2023-09-07)

### Features

-   better assets interactive command ([8eb840f](https://github.com/Avivbens/shell-config/commit/8eb840f7e1b1738ecb0b153e905d4f8042e7f849))

### Bug Fixes

-   bug of shell command overwrite after update ([8eb840f](https://github.com/Avivbens/shell-config/commit/8eb840f7e1b1738ecb0b153e905d4f8042e7f849))

### 2.3.1 (2023-09-04)

### Bug Fixes

-   update command enter sudo password enabled ([e87ec89](https://github.com/Avivbens/shell-config/commit/e87ec890c83e49f8d5a6428a1cc48c2ac835675c))

## 2.3.0 (2023-09-04)

### Features

-   support completion for the CLI ([#38](https://github.com/Avivbens/shell-config/issues/38)) ([1f677f7](https://github.com/Avivbens/shell-config/commit/1f677f70e86bf44016ff5dfc601f2d9dbf357fe6)), closes [#37](https://github.com/Avivbens/shell-config/issues/37) [#34](https://github.com/Avivbens/shell-config/issues/34)

### 2.2.1 (2023-09-03)

### Features

-   support for mcfly, auto-check for updates on bootstrap ([#34](https://github.com/Avivbens/shell-config/issues/34)) ([fb1c1fc](https://github.com/Avivbens/shell-config/commit/fb1c1fc9d0036a6369e2a02e7057fd1eff84353e))

## 2.1.0 (2023-08-31)

### Features

-   setup assets command, remove assets setup from install command ([#33](https://github.com/Avivbens/shell-config/issues/33)) ([fc3aa45](https://github.com/Avivbens/shell-config/commit/fc3aa450b3310fd243cbdfb308940864b158d0e3))

### 2.0.1 (2023-08-30)

### Bug Fixes

-   external functionality, show update available just for major releases ([#32](https://github.com/Avivbens/shell-config/issues/32)) ([5d078a5](https://github.com/Avivbens/shell-config/commit/5d078a5b4017df3613e2c95a4c460c5cd882bf48))

## 2.0.0 (2023-08-28)

### ⚠ BREAKING CHANGES

-   Release v2 into master (#31)

### Features

-   Release v2 into master ([#31](https://github.com/Avivbens/shell-config/issues/31)) ([c376855](https://github.com/Avivbens/shell-config/commit/c3768550d0aa3534bbad3280cc0d1bbe3248c27d)), closes [#25](https://github.com/Avivbens/shell-config/issues/25) [#27](https://github.com/Avivbens/shell-config/issues/27) [#28](https://github.com/Avivbens/shell-config/issues/28)

## 1.1.0 (2023-08-17)

### Features

-   git feature ([#22](https://github.com/Avivbens/shell-config/issues/22)) ([c4ea187](https://github.com/Avivbens/shell-config/commit/c4ea1878d0ac5921babbd9baf7a719bd6b88736d))

### 1.0.1 (2023-08-17)

## 1.0.0 (2023-08-17)
