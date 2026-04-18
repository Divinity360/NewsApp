#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <React_RCTAppDelegate/RCTDefaultReactNativeFactoryDelegate.h>
#import <React_RCTAppDelegate/RCTReactNativeFactory.h>
#import <ReactAppDependencyProvider/RCTAppDependencyProvider.h>

@interface ReactNativeDelegateImpl : RCTDefaultReactNativeFactoryDelegate
@end

@implementation ReactNativeDelegateImpl

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  ReactNativeDelegateImpl *delegate = [ReactNativeDelegateImpl new];
  RCTReactNativeFactory *factory = [[RCTReactNativeFactory alloc] initWithDelegate:delegate];
  delegate.dependencyProvider = [RCTAppDependencyProvider new];

  self.reactNativeDelegate = delegate;
  self.reactNativeFactory = factory;

  self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];

  [factory startReactNativeWithModuleName:@"NewsApp"
                                 inWindow:self.window
                            launchOptions:launchOptions];

  return YES;
}

@end
