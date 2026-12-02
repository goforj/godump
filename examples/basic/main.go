//go:build ignore
// +build ignore

package main

import (
	"github.com/goforj/godump"
)

// Profile holds the account details shown in the dump.
type Profile struct {
	Age   int
	Email string
}

// User includes a nested profile so the dump can show its structure.
type User struct {
	Name    string
	Profile Profile
}

// main demonstrates basic dumping.
func main() {
	user := User{
		Name: "Alice",
		Profile: Profile{
			Age:   30,
			Email: "alice@example.com",
		},
	}

	// Dump expands nested values and prints each field with its type.
	godump.Dump(user)
	// Output:
	// #main.User {
	//   +Name    => "Alice" #string
	//   +Profile => #main.Profile {
	//     +Age   => 30 #int
	//     +Email => "alice@example.com" #string
	//   }
	// }
}
