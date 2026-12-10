//go:build ignore
// +build ignore

package main

import "goforj.dev/godump"

func main() {
	// WithoutColor disables colorized output for the dumper.

	// Example: disable colors
	// Default: false
	v := map[string]int{"a": 1}
	d := godump.NewDumper(godump.WithoutColor())
	d.Dump(v)
	// (prints without color)
	// #map[string]int {
	//   a => 1 #int
	// }
}
