//go:build ignore
// +build ignore

package main

import "github.com/goforj/godump"

// Profile holds the account details nested in a user.
type Profile struct {
	Age   int
	Email string
}

// User represents the account being inspected.
type User struct {
	Name    string
	Profile Profile
}

// main shows how Dump displays nested fields and their types.
func main() {
	godump.Dump(User{
		Name: "Alice",
		Profile: Profile{
			Age:   30,
			Email: "alice@example.com",
		},
	})
	// Output:
	// #main.User {
	//   +Name    => "Alice" #string
	//   +Profile => #main.Profile {
	//     +Age   => 30 #int
	//     +Email => "alice@example.com" #string
	//   }
	// }
}
