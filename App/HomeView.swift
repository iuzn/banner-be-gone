import SafariServices
import SwiftUI

struct HomeView: View {
    static let extensionID = "com.ibrahimuzun.Banner-Be-Gone.Extension"
    static let site = URL(string: "https://ibrahimuzun.com/banner-be-gone")!

    @Environment(\.scenePhase) private var phase
    @Environment(\.openURL) private var openURL
    /// Nothing is said until Safari has answered.
    @State private var state: Bool?
    private var isOn: Bool { state ?? false }
    @State private var settingsFailed = false
    /// Safari on an iPad has a button of its own for extensions.
    private var isPad: Bool {
        #if DEBUG
        if OtherScreen.pair("screen", "x") != nil { return true }
        #endif
        return UIDevice.current.userInterfaceIdiom == .pad
    }

    var body: some View {
        GeometryReader { window in
            if window.size.width >= 700 { roomy(window.size) } else { phone }
        }
        .background(Color(.ground))
        .animation(.spring(duration: 0.45), value: state)
        .task(id: phase) { if phase == .active { await read() } }
        .alert("Settings did not open", isPresented: $settingsFailed) { Button("OK") {} } message: { Text("Open Settings, then Apps, Safari, Extensions, Banner Be Gone.") }
    }

    private var phone: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                PageView(clean: isOn)
                words
                if isOn { onCard } else { steps }
                about
            }.padding(.horizontal, 20).padding(.top, 12).padding(.bottom, 24).opacity(state == nil ? 0 : 1)
        }
        .safeAreaBar(edge: .bottom) { button.padding(.horizontal, 20).padding(.bottom, 8).opacity(state == nil ? 0 : 1) }
        .scrollEdgeEffectStyle(.soft, for: .bottom)
    }

    /// An iPad's window: wide, the page and the button at the left and the cards at the right; tall, one column in the middle.
    private func roomy(_ window: CGSize) -> some View {
        let wide = window.width >= 900 && window.width > window.height
        let layout = wide ? AnyLayout(HStackLayout(alignment: .center, spacing: 56)) : AnyLayout(VStackLayout(alignment: .leading, spacing: 32))
        return ScrollView {
            layout {
                VStack(alignment: .leading, spacing: 24) {
                    PageView(clean: isOn, tall: true)
                    words
                    button.frame(maxWidth: 360)
                }.frame(maxWidth: 580)
                VStack(spacing: 22) {
                    if isOn { onCard } else { steps }
                    about
                }.frame(maxWidth: wide ? 440 : 580)
            }.padding(40).frame(maxWidth: .infinity, minHeight: window.height).opacity(state == nil ? 0 : 1)
        }.scrollBounceBehavior(.basedOnSize)
    }

    private var words: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(isOn ? "It is on." : "It is off.").font(.text(40, .semibold, .largeTitle)).tracking(-1).foregroundStyle(Color(.ink)).contentTransition(.opacity)
            Text(isOn ? "The banners pages use to push an app are hidden in Safari." : "Two switches in Settings, and app banners leave your pages.")
                .font(.text(18)).foregroundStyle(Color(.quiet)).fixedSize(horizontal: false, vertical: true)
        }.padding(.horizontal, 4).accessibilityElement(children: .combine)
    }

    private var about: some View {
        Card {
            Row(symbol: "hand.raised", name: "What you read stays with you", detail: isPad ? "It works on your iPad and sends nothing anywhere." : "It works on your iPhone and sends nothing anywhere."); Hairline()
            Button { openURL(Self.site.appending(path: "privacy")) } label: { Row(symbol: "doc.text", name: "Privacy", detail: nil, leaves: true) }; Hairline()
            Button { openURL(Self.site.appending(path: "support")) } label: { Row(symbol: "questionmark.circle", name: "Support", detail: nil, leaves: true) }
        }.buttonStyle(.plain)
    }

    private var steps: some View {
        Card {
            Row(symbol: "1.circle", name: "Tap Open Safari settings", detail: "Or Settings, Apps, Safari, Extensions."); Hairline()
            Row(symbol: "2.circle", name: "Turn on Allow Extension", detail: nil); Hairline()
            Row(symbol: "3.circle", name: "Set All Websites to Allow", detail: nil)
        }
    }

    private var onCard: some View {
        Card {
            Row(symbol: "globe", name: "Banners still there?", detail: "In Safari settings, set All Websites to Allow."); Hairline()
            Row(symbol: "switch.2", name: "Want them on one site?", detail: isPad ? "In Safari, tap the extensions button beside the address, then Banner Be Gone, and switch it off there." : "In Safari, tap the button beside the address, then Banner Be Gone, and switch it off there."); Hairline()
            Button { openSettings() } label: { Row(symbol: "gearshape", name: "Open Safari settings", detail: nil, leaves: true) }.buttonStyle(.plain)
        }
    }

    private var button: some View {
        Group {
            if isOn { WideButton(name: "Try it on a page", symbol: "safari") { openURL(Self.site.appending(path: "try")) } }
            else { WideButton(name: "Open Safari settings", symbol: "gearshape") { openSettings() } }
        }
    }

    /// Safari tells only whether the extension is switched on, not which sites it may work on.
    private func read() async {
        state = (try? await SFSafariExtensionManager.stateOfExtension(withIdentifier: Self.extensionID))?.isEnabled ?? false
        #if DEBUG
        if UserDefaults.standard.bool(forKey: "on") { state = true }
        #endif
    }

    private func openSettings() {
        SFSafariSettings.openExtensionsSettings(forIdentifiers: [Self.extensionID]) { error in
            if error != nil { settingsFailed = true }
        }
    }
}
