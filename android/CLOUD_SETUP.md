# Direct cloud storage integration

Status: not configured or implemented. The existing Android Files picker is not a direct provider integration. Cloud upload and retrieve buttons remain disabled until a provider implementation is available.

## Required registrations

- Google Drive: enable Drive API and register the Android app `com.odiasmartlab.app` with its signing certificate fingerprints in Google Cloud. Use Google's supported Android authorization flow and the least-privileged Drive scope appropriate to the file workflow.
- OneDrive: register a public client for Android in Microsoft Entra, configure the package/signature redirect, supported personal/school account types and appropriate Microsoft Graph file scopes.
- Dropbox: register a Dropbox app, choose app-folder access, configure its Android redirect and the required files read/write scopes.

Register debug and release signing identities separately where required. Application client IDs are configuration, not account passwords. Never embed a client secret, refresh token or password in the APK or Git.

## Implementation required before enabling

1. Implement each provider's native sign-in using its supported Android SDK/flow, system browser and PKCE as applicable. Track authorization state and cancellation safely across activity recreation.
2. Store credentials in Android Keystore-backed storage; refresh or request sign-in again when necessary. Provide disconnect and account switching.
3. Upload editable `.wbd` documents through provider APIs, preserve remote IDs, avoid silent overwrites and surface progress, failures and retry.
4. List only accessible app-created boards, allow user to select one, download and validate it through the existing board import flow. Preserve a local recovery copy before replacement.
5. Test real accounts, sign-in cancellation, offline state, token expiry, duplicate names, large files and both debug/release signing. Never claim automatic sync unless explicitly implemented.

## References

- Google OAuth for installed apps: https://developers.google.com/identity/protocols/oauth2/native-app
- Google Drive Android authorization: https://developer.android.com/identity/authorization
- Microsoft identity platform Android: https://learn.microsoft.com/en-us/entra/msal/android/
- Dropbox OAuth guide: https://developers.dropbox.com/oauth-guide
