import SwiftUI

extension Font {
    static func text(_ size: CGFloat = 17, _ weight: Font.Weight = .regular, _ style: Font.TextStyle = .body) -> Font {
        .custom("InstrumentSans-Regular", size: size, relativeTo: style).weight(weight)
    }
}

/// The one button shape of the app: the system's glass, full width.
struct WideButton: View {
    let name: LocalizedStringKey, symbol: String, filled: Bool, act: () -> Void
    var body: some View {
        let face = Button(action: act) {
            Label(name, systemImage: symbol).font(.text(17, .semibold)).lineLimit(1).minimumScaleFactor(0.75).frame(maxWidth: .infinity, minHeight: 34)
        }.buttonBorderShape(.capsule).controlSize(.large)
        if filled { face.buttonStyle(.glassProminent) } else { face.buttonStyle(.glass).foregroundStyle(Color(.ink)) }
    }
}

struct Card<Content: View>: View {
    @ViewBuilder let content: Content
    var body: some View {
        VStack(spacing: 0) { content }.padding(.horizontal, 18).padding(.vertical, 4)
            .frame(maxWidth: .infinity, alignment: .leading).background(Color(.surface), in: .rect(cornerRadius: 26))
    }
}

struct Hairline: View { var body: some View { Rectangle().fill(Color(.line)).frame(height: 1).padding(.leading, 42) } }

struct Row: View {
    let symbol: String, name: LocalizedStringKey, detail: LocalizedStringKey?
    var leaves = false
    var body: some View {
        HStack(alignment: detail == nil ? .center : .firstTextBaseline, spacing: 14) {
            Image(systemName: symbol).font(.system(size: 19, weight: .medium)).foregroundStyle(.tint).frame(width: 28).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(name).font(.text(17, .medium)).foregroundStyle(Color(.ink))
                if let detail { Text(detail).font(.text(15, .regular, .subheadline)).foregroundStyle(Color(.quiet)) }
            }
            Spacer(minLength: 0)
            if leaves { Image(systemName: "arrow.up.right").font(.system(size: 14, weight: .semibold)).foregroundStyle(Color(.quiet)).accessibilityHidden(true) }
        }.padding(.vertical, 13).frame(minHeight: 54).contentShape(.rect)
    }
}
