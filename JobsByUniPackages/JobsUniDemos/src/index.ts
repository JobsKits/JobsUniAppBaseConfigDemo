const byKind = {
  mediaGrid: ['JobsMediaGridDemoVC', 'JobsMediaGridMomentsDemoVC'],
  timers: [
    'TimerDemoVC', 'JobsTimerMgrDemoVC', 'JobsCountdownDemoVC', 'JobsCountdownLayerDemoVC',
    'JobsWorkerDemoVC', 'ClockDemoVC', 'JobsImageRotationDemoVC', 'JobsSysProgressDemoVC',
    'JobsProgressDemoVC', 'FTDashboadDemoVC',
  ],
  input: ['JobsHandwritingDemoVC', 'JobsSwiftSearcherDemoVC'],
  remoteKits: ['JobsRemoteKitsDemo'],
  mobileDB: ['JobsMobileDBDemo'],
  storage: ['UniIndexedDBDemo', 'UniAppSQLiteDemo', 'UniStorageDemo'],
  network: [
    'JobsNetworkingDemoVC', 'JobsWebSocketDemoVC', 'MoyaDemoVC', 'AFDemoVC',
    'JobsNetworkingListDemoVC.requestAPI', 'JobsNetworkingListDemoVC.uploadFile',
    'JobsNetworkingListDemoVC.concurrentRequests', 'JobsNetworkingListDemoVC.downloadToLocal',
    'JobsNetworkingListDemoVC.generalRequest',
    'YTKNetworkDemoVC.GET', 'YTKNetworkDemoVC.POST', 'YTKNetworkDemoVC.PUT', 'YTKNetworkDemoVC.DELETE',
    'YTKNetworkDemoVC.PATCH', 'YTKNetworkDemoVC.HEAD', 'YTKNetworkDemoVC.OPTIONS',
    'YTKNetworkDemoVC.CONNECT', 'YTKNetworkDemoVC.TRACE',
  ],
  tools: [
    'JobsStringCompressionDemoVC', 'JobsClipboardCueDemoVC', 'JobsRandomNumberDemoVC',
    'SafeCodableDemoVC', 'SnowflakeDemoVC', 'PhotoAlbumDemoVC', 'JobsOpenDemoVC',
  ],
  examples: ['CNIDDemoVC', 'JobsSwiftCountryCodeCtrlDemoVC', 'JobsSwiftGraphicCaptchaDemoVC', 'PromiseKitDemoVC'],
  barcode: ['QRCodeDemoVC'],
  engineBridge: ['UnityDemoVC', 'FlutterDemoVC'],
  containers: [
    'JobsMicroApplicationDemoVC', 'JobsMultiSessionDemoVC', 'JobsMPaaSDemoVC', 'JobsSandboxDemoVC', 'JobsPWADemoVC',
  ],
  timingGames: [
    'TaskCenterComponentDemoVC', 'JobsMultiTimerTableDemoVC', 'LuckyWheelDemoVC', 'RedPacketRainDemoVC',
  ],
  moreControls: [
    'JobsLabelRotationDemoVC', 'JobsLongPressLikeDemoVC', 'SphereDemoVC', 'IrregularButtonDemoVC',
    'JobsDockingScrollDemoVC', 'TraitChangeDemoVC', 'SnapKitAnimationDemoVC', 'JobsNavigationDemoVC',
    'JobsViewPushDemoVC', 'SafetyPushDemoVC',
  ],
  business: [
    'JobsPostDraftDemoVC', 'LGOEditProfileDemoVC', 'JobsAppDoorDemoVC', 'MessageListDemoVC',
    'JobsSwiftCommentDemoVC', 'GKPhotoBrowserByUIKitDemoVC', 'GKPhotoBrowserByTextureSwiftSupportDemoVC',
    'JobsAvatarHistoryDemoVC',
  ],
  controls: [
    'UITextFieldDemoVC', 'UITextViewDemoVC', 'KeyboardDemoVC', 'FSPopoverDemoVC', 'UIAlertDemoVC',
    'SwiftEntryKitDemoVC', 'ToastDemoVC', 'JobsContextMenuDemoVC', 'SafetyPresentDemoVC',
    'JobsSideDrawerDemoVC', 'FoldTableDemoVC', 'EmptyTableViewDemoVC', 'EmptyCollectionViewDemoVC',
    'UITableViewCellCornerDemoVC', 'JobsSwiftRefresherDemoVC',
    'JobsDouyinRefreshDemoVC', 'SkeletonViewDemoVC', 'JobsButtonCoverCellDemoListVC.tableView',
    'JobsButtonCoverCellDemoListVC.collectionView', 'CoreTextLearningDemoVC', 'RichTextDemoVC',
    'JobsTextDemoVC', 'JobsBulletTextDemoVC', 'UILabelScrollingDemoVC', 'JobsLabelBehaviorDemoVC',
    'JobsInteractiveLabelDemoVC', 'JobsMarqueeDemoVC', 'JobsCardStackDemoVC', 'JobsWalletDemoVC',
    'PicLoadDemoVC', 'BRPickerDemoVC', 'LunarDemoVC', 'JobsSwiftCalendarDemoVC', 'GestureUnlockDemoVC',
    'SlideToUnlockDemoVC', 'JobsSwiftExcelDemoVC', 'TabBarDemoVC', 'JobsSwiftNumberStepperDemoVC',
    'JobsButtonDemoVC', 'UIButtonDemoVC', 'UIButtonBackgroundColorDemoVC', 'JobsControlEventsDemoVC',
    'AnimatedButtonNumberDemoVC', 'AnimationEffectLabelDemoVC',
  ],
} as const;

export type DemoKind = keyof typeof byKind;
export const demoRoutes: Readonly<Record<string, DemoKind>> = Object.fromEntries(
  Object.entries(byKind).flatMap(([kind, ids]) => ids.map(id => [id, kind as DemoKind])),
);

export function supportsDemo(id: string) {
  return Object.prototype.hasOwnProperty.call(demoRoutes, id);
}

export const partialDemoRoutes: readonly string[] = [
  'YTKNetworkDemoVC.CONNECT', 'YTKNetworkDemoVC.TRACE',
];
