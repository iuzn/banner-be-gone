import SwiftUI

/// A web page with an app banner nailed to its top. When the extension is on, one nail gives, the banner swings and falls.
struct PageView: View {
    let clean: Bool
    /// An iPad has room for a longer page.
    var tall = false
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var angle = 0.0
    @State private var drop = 0.0

    var body: some View {
        ZStack(alignment: .top) {
            page
            banner.rotationEffect(.degrees(angle), anchor: UnitPoint(x: 0.07, y: 0.5)).offset(y: drop).opacity(drop > 0 && still ? 0 : 1)
                .padding(.horizontal, 14).padding(.top, 14)
        }
        .frame(height: tall ? 340 : 250).frame(maxWidth: .infinity)
        .background(Color(.surface)).clipShape(.rect(cornerRadius: 34))
        .sensoryFeedback(.impact(weight: .medium), trigger: clean) { _, now in now }
        .task(id: clean) { await move() }
        .accessibilityHidden(true)
    }

    private func move() async {
        guard clean else {
            withAnimation(still ? nil : .spring(duration: 0.5)) { angle = 0; drop = 0 }
            return
        }
        guard drop == 0 else { return }
        if still { drop = 420; return }
        try? await Task.sleep(for: .milliseconds(500))
        withAnimation(.interpolatingSpring(stiffness: 60, damping: 5)) { angle = 27 }
        try? await Task.sleep(for: .milliseconds(1300))
        withAnimation(.easeIn(duration: 0.45)) { drop = 420; angle = 48 }
    }

    private var banner: some View {
        HStack(spacing: 12) {
            Circle().fill(.black.opacity(0.45)).frame(width: 11, height: 11)
            RoundedRectangle(cornerRadius: 9).fill(.white.opacity(0.92)).frame(width: 36, height: 36)
            VStack(alignment: .leading, spacing: 7) {
                Capsule().fill(.white.opacity(0.92)).frame(width: 92, height: 9)
                Capsule().fill(.white.opacity(0.5)).frame(width: 62, height: 7)
            }
            Spacer(minLength: 0)
            Text("OPEN").font(.system(size: 13, weight: .bold)).foregroundStyle(Color(red: 0.8, green: 0.22, blue: 0.1)).padding(.horizontal, 14).frame(height: 30).background(.white, in: .capsule)
        }
        .padding(.horizontal, 14).frame(height: 64)
        .background(Color.accentColor.gradient, in: .rect(cornerRadius: 20)).shadow(color: .black.opacity(0.18), radius: 10, y: 6)
    }

    private var page: some View {
        VStack(alignment: .leading, spacing: 13) {
            Capsule().fill(Color(.ink).opacity(0.8)).frame(width: 190, height: 15)
            Capsule().fill(Color(.ink).opacity(0.8)).frame(width: 128, height: 15).padding(.bottom, 8)
            ForEach(tall ? [1.0, 0.94, 0.98, 0.9, 0.96, 0.92, 0.99, 0.6] : [1.0, 0.94, 0.98, 0.6], id: \.self) { part in
                Line(part: part).fill(Color(.line)).frame(height: 9)
            }
        }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 26).padding(.top, 100)
    }
}

/// A line of text on the page, a part of the page's width long.
private struct Line: Shape {
    let part: Double
    func path(in rect: CGRect) -> Path { Capsule().path(in: CGRect(x: rect.minX, y: rect.minY, width: rect.width * part, height: rect.height)) }
}
