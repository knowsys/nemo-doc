---
title: Installation
description: Getting the command-line tool nmo, as a download, with Nix, with Docker, or from source.
---

This page is about the command-line tool `nmo`. To use Nemo [in the browser](/nemo-doc/installation/browser), you do not need to install anything.

## Download

The [releases page](https://github.com/knowsys/nemo/releases) has archives for Linux, macOS and Windows:

| System | Archive |
|---|---|
| Linux | `nemo_v0.12.0_x86_64-unknown-linux-gnu.tar.gz`, or `aarch64` for ARM processors |
| macOS | `nemo_v0.12.0_aarch64-apple-darwin.tar.gz`, or `x86_64` for Intel processors |
| Windows | `nemo_v0.12.0_x86_64-pc-windows-msvc.zip` |

Unpack the archive, and move the file `nmo` (on Windows `nmo.exe`) to a directory in which your system looks for programs. Then check that it works:

```bash
nmo --version
```

The archive also contains `nemo-language-server`, which [VS Code](/nemo-doc/installation/vscode) and other editors use.

## Nix

Nemo is available as a [flake](https://wiki.nixos.org/wiki/Flakes) for the package manager [Nix](https://nixos.org/). You can run it without installing it:

```bash
nix run github:knowsys/nemo -- my-program.rls
```

Or start a shell in which `nmo` is available:

```bash
nix shell github:knowsys/nemo
```

To add Nemo to a system configuration or to [home-manager](https://github.com/nix-community/home-manager/), first add the flake as an input:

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

Then add the package, where `system` is the type of your system, such as `x86_64-linux`:

```nix
environment.systemPackages = [ nemo.packages."${system}".nemo ];
```

There is also an overlay for `nixpkgs`:

```nix
nixpkgs.overlays = [ nemo.overlays.default ];
environment.systemPackages = [ pkgs.nemo ];
```

The flake contains the bindings for [Python](/nemo-doc/installation/python) and [JavaScript](/nemo-doc/installation/wasm) as `nemo-python` and `nemo-wasm`. The following commands start a Python or a Node.js interpreter in which they are available:

```bash
nix run github:knowsys/nemo#python3
nix run github:knowsys/nemo#nodejs
```

To work on Nemo itself with Nix, `nix develop` starts a shell with all tools.

## Building from source

Nemo is written in Rust.
To build it you need the current stable version of the [Rust compiler](https://rustup.rs/). 
Download Nemo's source code and build the tool like so:

```bash
git clone https://github.com/knowsys/nemo.git
cd nemo
cargo build --release
```

The result is the file `target/release/nmo`.

