---
title: Nemo in the browser
description: Writing and running programs in Nemo Web, without an installation.
---

[Nemo Web](https://tools.iccl.inf.tu-dresden.de/nemo/) lets you write and run Nemo programs directly in your browser and view their results. You do not need to install anything.

![Nemo Web with a program about a family in the upper part, and the table of the derived ancestors in the lower part](../../../assets/screenshot-nemo-web.png)

## Running a program

Write a program in the editor or choose one from **Examples**. Run it with the blue button or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.
The results area shows a table for each [output predicate](/nemo-doc/reference/inputs-outputs#output), with a button to download it as a CSV file.
If the program includes an [`@export`](/nemo-doc/reference/exports), you can also download the file it produces.

Programs run locally in your browser. Programs that import data from the web make requests to the corresponding servers. Large datasets can exceed the browser's memory limits; the [command-line tool](/nemo-doc/installation/cli) runs outside these limits.

## Files

The button to the left of the Program tab opens the file list. You can add files from your computer or create new ones. A program refers to them by filename: `@import person from csv { resource: "people.csv" } .` reads `people.csv` from this list. You can also add [module files](/nemo-doc/reference/modules), such as `hops.rls` for `@use hops`.

A program can also read data from the web if the server allows requests from Nemo Web. If the server does not allow this, download the data and add it as a file.

## Sharing a program

The page address contains the program and its text files. To share your work, copy it from the address bar. Anyone who opens it sees the same program. Very large files are not included in the shared address.

## Explaining results

Nemo can explain why a fact is true. Hover over a result row and choose **Explain this inference** at its right end. A new page shows the fact together with the rules and facts used to derive it:

![An explanation tree showing how shared(eiko) follows from three facts about mothers](../../../assets/screenshot-explanation.png)

This explains the fact `shared(eiko)` from the [first program of the guide](/nemo-doc/guide/facts-and-rules). Facts are green, with the rules connecting them shown in between. The leaves at the bottom are facts stated in the program.

You can continue to explore from here, for example to find other facts that were derived in the same way.

The explanations are shown by the [Nemo Explanation Visualizer](https://github.com/imldresden/nev).

## Reporting problems

If something does not work, please report it in the [Nemo Web issue tracker](https://github.com/knowsys/nemo-web/issues).
