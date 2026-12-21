---
title: Installation
description: Getting the command-line tool nmo as a download, with Nix, or from source.
---

This page explains how to install the command-line tool `nmo`. To use Nemo [in the browser](/nemo-doc/installation/browser), you do not need to install anything.

## Download

The [releases page](https://github.com/knowsys/nemo/releases) has archives for Linux, macOS and Windows:

| System | Archive |
|---|---|
| Linux | `nemo_v0.12.0_x86_64-unknown-linux-gnu.tar.gz`, or `aarch64` for ARM processors |
| macOS | `nemo_v0.12.0_aarch64-apple-darwin.tar.gz`, or `x86_64` for Intel processors |
| Windows | `nemo_v0.12.0_x86_64-pc-windows-msvc.zip` |

Unpack the archive and move `nmo` (`nmo.exe` on Windows) to a directory where your system looks for programs, as listed in the `PATH` environment variable. Then check the installation:

```bash
nmo --version
```

The archive also contains `nemo-language-server`, which provides code checking and other features for [VS Code](/nemo-doc/installation/vscode) and other editors.

## Nix

For the [Nix](https://nixos.org/) package manager, Nemo provides a [flake](https://wiki.nixos.org/wiki/Flakes) that defines its packages and build environment. Run Nemo with:

```bash
nix run github:knowsys/nemo -- my-program.rls
```

To start a shell in which `nmo` is available, use:

```bash
nix shell github:knowsys/nemo
```

To add Nemo to a system configuration or to [Home Manager](https://github.com/nix-community/home-manager/), first add the flake as an input:

```nix
{
  inputs = {
    nixpkgs.url = "…";
    nemo = {
      url = "github:knowsys/nemo";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };
}
```

Then add the package, using your platform, such as `x86_64-linux`, for `system`:

```nix
environment.systemPackages = [ nemo.packages."${system}".nemo ];
```

You can also use an overlay to add Nemo's packages to `nixpkgs`:

```nix
nixpkgs.overlays = [ nemo.overlays.default ];
environment.systemPackages = [ pkgs.nemo ];
```

The flake also provides the [Python](/nemo-doc/installation/python) and [JavaScript](/nemo-doc/installation/wasm) packages as `nemo-python` and `nemo-wasm`. These commands start a Python or Node.js interpreter with the corresponding package available:

```bash
nix run github:knowsys/nemo#python3
nix run github:knowsys/nemo#nodejs
```

To work on Nemo itself, run `nix develop` in its source directory to start a shell with the development tools.

## Building from source

Nemo is written in Rust.
To build it you need the current stable version of the [Rust compiler](https://rustup.rs/). 
Download Nemo's source code and build the tool:

```bash
git clone https://github.com/knowsys/nemo.git
cd nemo
cargo build --release
```

The resulting executable is `target/release/nmo` (`target/release/nmo.exe` on Windows).

