# The Hurt Locker 2.2.3 for Foundry V14

Version 2.2.3 was first distributed as a prerelease. Its original tag, ZIP and manifest are the release artifacts. The current guide lives on the repository homepage and the V14 branch. The V13 manifest continues to use the main branch.

## Foundry package listing

| Field | Value |
| --- | --- |
| Package ID | `the-hurt-locker` |
| Version | `2.2.3` |
| Manifest URL | https://raw.githubusercontent.com/MotoMoto1234/the-hurt-locker/v2.2.3/module.json |
| Release Notes URL | https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.2.3 |
| Project URL | https://github.com/MotoMoto1234/the-hurt-locker |
| Minimum and verified Foundry | `14.371` |
| Maximum Foundry | `14` |
| System | D&D 5e 6.1.2–6.1.99 |
| Required modules | Midi-QOL 14.7.2–14.7.99 and libWrapper |

Use the tagged manifest for the listing. The installed manifest points to the versioned GitHub asset. Check the [public listing](https://foundryvtt.com/packages/the-hurt-locker) and a fresh install before posting the announcement.

## Future releases

Work from `v14-2.0`. Use a new version and matching tag for changes to the install package. Update the manifest, badge links, documentation and release notes before building.

```
python tools/build_release.py --output ../Releases/the-hurt-locker
```

Verify both archives and the standalone manifest. Attach `module.json` and `module.zip` to the matching GitHub release. Keep the V13 manifest on main while V13 users still rely on it.
