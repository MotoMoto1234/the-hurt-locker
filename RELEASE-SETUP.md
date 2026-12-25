# The Hurt Locker 2.3.0 for Foundry V14

Build from the V14 copy. Keep the V13 manifest on the main branch.

## Foundry package listing

| Field | Value |
| --- | --- |
| Package ID | `the-hurt-locker` |
| Version | `2.3.0` |
| Manifest URL | https://github.com/MotoMoto1234/the-hurt-locker/releases/download/v2.3.0/module.json |
| Release Notes URL | https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.3.0 |
| Project URL | https://github.com/MotoMoto1234/the-hurt-locker |
| Minimum and verified Foundry | `14.371` |
| Maximum Foundry | `14` |
| System | D&D 5e 6.1.2–6.1.99 |
| Required modules | Midi-QOL 14.7.2–14.7.99 and libWrapper |

Use the versioned release asset for the listing. The original 2.3.0 source tag predates the update fix. Both the corrected release asset and the installed ZIP point to the V14 branch for future updates. Check the [public listing](https://foundryvtt.com/packages/the-hurt-locker) and a fresh install before posting the announcement.

## Future releases

Keep `manifest` set to `https://raw.githubusercontent.com/MotoMoto1234/the-hurt-locker/v14-2.0/module.json`. Use a new version and matching tag for changes to the install package. Update the download and changelog URLs, badge links, documentation and release notes before building.

```
python tools/build_release.py --output ../Releases/the-hurt-locker
```

Verify both archives and the standalone manifest. Publish the tag with `module.json` and `module.zip` attached to its GitHub release. Verify the public downloads before advancing `v14-2.0` to the release commit so Setup always sees an available ZIP. Keep the V13 manifest on `main`.
