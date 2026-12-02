//go:build ignore
// +build ignore

package main

import "github.com/goforj/godump"

// User is the value inspected by the example.
type User struct {
	Name string
}

// main dumps a user with its field names and types.
func main() {
	godump.Dump(User{Name: "Alice"})
	// Output:
	// #main.User {
	//   +Name => "Alice" #string
	// }
}
