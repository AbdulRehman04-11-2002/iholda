export {};

declare global {
  namespace ReactNavigation {
    // React Navigation v7 defaults `RootParamList` to `{}`.
    // This app doesn't maintain a strict, centralized param list yet, so we
    // use a permissive index signature to keep `useNavigation()` usable.
    interface RootParamList {
      [routeName: string]: object | undefined;
    }
  }
}

