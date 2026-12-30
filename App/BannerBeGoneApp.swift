import SwiftUI

@main
struct BannerBeGoneApp: App {
    var body: some Scene { WindowGroup { HomeView().modifier(OtherScreen()) } }
}
