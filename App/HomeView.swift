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

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                PageView(clean: isOn)
                VStack(alignment: .leading, spacing: 6) {
                    Text(isOn ? "It is on." : "It is off.").font(.text(40, .semibold, .largeTitle)).tracking(-1).foregroundStyle(Color(.ink)).contentTransition(.opacity)
                    Text(isOn ? "Pages open in Safari without banners that push an app." : "Two switches in Settings, and app banners leave your pages.")
                        .font(.text(18)).foregroundStyle(Color(.quiet)).fixedSize(horizontal: false, vertical: true)
                }.padding(.horizontal, 4).accessibilityElement(children: .combine)
                if isOn { onCard } else { steps }
                Card {
                    Row(symbol: "hand.raised", name: "What you read stays with you", detail: "It works on your iPhone and sends nothing anywhere."); Hairline()
                    Button { openURL(Self.site.appending(path: "privacy")) } label: { Row(symbol: "doc.text", name: "Privacy", detail: nil, leaves: true) }; Hairline()
                    Button { openURL(Self.site.appending(path: "support")) } label: { Row(symbol: "questionmark.circle", name: "Support", detail: nil, leaves: true) }
                }.buttonStyle(.plain)
            }.padding(.horizontal, 20).padding(.top, 12).padding(.bottom, 24).opacity(state == nil ? 0 : 1)
        }
        .background(Color(.ground))
        .safeAreaBar(edge: .bottom) { buttons.opacity(state == nil ? 0 : 1) }
        .scrollEdgeEffectStyle(.soft, for: .bottom)
        .animation(.spring(duration: 0.45), value: state)
        .task(id: phase) { if phase == .active { await read() } }
        .alert("Settings did not open", isPresented: $settingsFailed) { Button("OK") {} } message: { Text("Open Settings, then Apps, Safari, Extensions, Banner Be Gone.") }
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
            Row(symbol: "switch.2", name: "Want them on one site?", detail: "In Safari, tap the button beside the address, then Banner Be Gone, and switch it off there."); Hairline()
            Button { openSettings() } label: { Row(symbol: "gearshape", name: "Open Safari settings", detail: nil, leaves: true) }.buttonStyle(.plain)
        }
    }

    private var buttons: some View {
        Group {
            if isOn { WideButton(name: "Try it on a page", symbol: "safari") { openURL(Self.site.appending(path: "try")) } }
            else { WideButton(name: "Open Safari settings", symbol: "gearshape") { openSettings() } }
        }.padding(.horizontal, 20).padding(.bottom, 8)
    }

    /// Safari tells only whether the extension is switched on, not which sites it may work on.
    private func read() async {
        state = (try? await SFSafariExtensionManager.stateOfExtension(withIdentifier: Self.extensionID))?.isEnabled ?? false
    }

    private func openSettings() {
        SFSafariSettings.openExtensionsSettings(forIdentifiers: [Self.extensionID]) { error in
            if error != nil { settingsFailed = true }
        }
    }
}
