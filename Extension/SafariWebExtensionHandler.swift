import SafariServices

/// Safari asks every web extension for a principal class. The extension sends the app no messages, so this only answers.
final class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {
    func beginRequest(with context: NSExtensionContext) {
        context.completeRequest(returningItems: nil, completionHandler: nil)
    }
}
