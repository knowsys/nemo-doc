---
title: Nemo in the browser
description: Writing and running programs in Nemo Web, without an installation.
---

[Nemo Web](https://tools.iccl.inf.tu-dresden.de/nemo/) is the easiest way to use Nemo. 
It is an editor for Nemo programs that is also able to run them directly in the browser and show the results. You do not need to install anything.

![Nemo Web with a program about a family in the upper part, and the table of the derived ancestors in the lower part](../../../assets/screenshot-nemo-web.png)

## Running a program

Write a program directly in the editor or choose one from the **Examples**. You can run it by pressing the blue button, or with <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.
The lower part then shows a table for each [output](/nemo-doc/reference/inputs-outputs#output), with a button to download it as a CSV file.
If a predicate has an [`@export`](/nemo-doc/reference/exports), you can also download the file that this export describes.

The computation takes place in your browser, on your computer. Nothing is sent to a server, except by programs that import data from the web. Very large data can exceed the memory that a browser provides. The [command-line tool](/nemo-doc/installation/cli) has no such limit and is faster.

## Files

Clicking the button on the left, next to the Program tab, opens the list of files. You can add files from your computer or write new ones. A program refers to them by their names, so `@import person from csv { resource: "people.csv" } .` reads the file `people.csv` from this list. [Modules](/nemo-doc/reference/modules) are files as well, such as `hops.rls` for `@use hops`.

A program can also read data from the web. This works only if the server allows web pages to use its data, which many public services do. If it does not, download the data and add it as a file.

## Sharing a program

The address of the page contains the program and its text files. To share your work, copy the address from the address bar. Whoever opens it sees the same program. Very large files are left out.

## Explaining results

Nemo can explain why a fact is true. Move the mouse over a row of a result, and choose **Explain this inference** at its right end. A new page shows the fact together with the rules and facts that it follows from:

![A tree that begins with the fact shared(eiko) and leads over several rules down to three facts about mothers](../../../assets/screenshot-explanation.png)

This is the explanation of the fact `shared(eiko)` in the [first program of the guide](/nemo-doc/guide/facts-and-rules). Facts are green, and between them are the rules that connect them. At the lower ends are facts that are stated in the program.

You can continue to explore from here, for example to find other facts that were derived in the same way.

The explanations are shown by the [Nemo Explanation Visualizer](https://github.com/imldresden/nev).

## Reporting problems

If something does not work, please tell us in the [issue tracker of Nemo Web](https://github.com/knowsys/nemo-web/issues).
