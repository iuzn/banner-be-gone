import SwiftUI

/// Debug builds can be laid out for another screen: `-screen 1210x834` shows it small, so the iPad's layout is seen on an
/// iPhone. `-tile 1,0` shows one phone-sized piece of it at full size; the pieces together are a sharp picture.
struct OtherScreen: ViewModifier {
    func body(content: Content) -> some View {
        #if DEBUG
        if let size = Self.pair("screen", "x") {
            GeometryReader { space in
                let k = min(space.size.width / size.width, space.size.height / size.height)
                if let tile = Self.pair("tile", ",") {
                    content.frame(width: size.width, height: size.height)
                        .offset(x: -tile.width * space.size.width, y: -tile.height * space.size.height)
                        .statusBarHidden().persistentSystemOverlays(.hidden)
                } else {
                    content.frame(width: size.width, height: size.height).clipped().scaleEffect(k)
                        .position(x: space.size.width / 2, y: space.size.height / 2)
                }
            }
            .ignoresSafeArea()
        } else { content }
        #else
        content
        #endif
    }

    #if DEBUG
    static func pair(_ key: String, _ mark: Character) -> CGSize? {
        let two = UserDefaults.standard.string(forKey: key)?.split(separator: mark).compactMap { Double($0) } ?? []
        return two.count == 2 ? CGSize(width: two[0], height: two[1]) : nil
    }
    #endif
}
