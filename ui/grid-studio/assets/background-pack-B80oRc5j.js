import{i as e}from"./jsx-runtime-CGNmBGMG.js";import{C as t,X as n,et as r,z as i}from"./site-kit-DcwWdF4M.js";import{_ as a,h as o,n as s}from"./menu-background-CR8CaE-s.js";var c=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21],l=Array.from({length:64},(e,t)=>Math.floor(Math.abs(Math.sin(t+1))*2**32)>>>0);function u(e){let t=e.length,n=new Uint8Array(((t+8>>6)+1)*64);n.set(e),n[t]=128;let r=new DataView(n.buffer),i=new Uint32Array(16);r.setUint32(n.length-8,t*8>>>0,!0),r.setUint32(n.length-4,Math.floor(t/536870912),!0);let a=1732584193,o=4023233417,s=2562383102,u=271733878;for(let e=0;e<n.length;e+=64){for(let t=0;t<16;t++)i[t]=r.getUint32(e+t*4,!0);let t=a,n=o,d=s,f=u;for(let e=0;e<64;e++){let r,a;e<16?(r=n&d|~n&f,a=e):e<32?(r=f&n|~f&d,a=(5*e+1)%16):e<48?(r=n^d^f,a=(3*e+5)%16):(r=d^(n|~f),a=7*e%16);let o=c[(e>>4)*4+e%4];r=r+t+l[e]+i[a]>>>0,t=f,f=d,d=n,n=n+(r<<o|r>>>32-o)>>>0}a=a+t>>>0,o=o+n>>>0,s=s+d>>>0,u=u+f>>>0}let d=new Uint8Array(16),f=new DataView(d.buffer);return[a,o,s,u].forEach((e,t)=>f.setUint32(t*4,e,!0)),d}var d=4194304;async function f(e){return[...new Uint8Array(await crypto.subtle.digest(`SHA-256`,e))].map(e=>e.toString(16).padStart(2,`0`)).join(``)}async function p(e,a,o){let s=await f(a),c=await t(`/install/packs`,{method:`POST`,body:{kind:e,sha256:s,size:a.length}}),l=0;for(o?.(c.received/a.length);!c.ready;){let e=c.received;if(c=await t(`/install/packs/${c.id}?offset=${e}`,{method:`PUT`,raw:a.subarray(e,Math.min(a.length,e+d))}),l=c.received>e?0:l+1,l>2)throw Error(r(`Не получилось отправить файл на сайт. Попробуй ещё раз.`));o?.(c.received/a.length)}return i(`${location.origin}/api/catalog/install/${e}-${s}-${a.length}${n===`en`?`-en`:``}`)}var m=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/dashboard.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_search_results.vcss_c" />
	</styles>
	<DOTADashboard class="InitialDisplay NoEmbedChatInPage" hittest="false">
		<Panel id="DashboardCenter">
			<Panel id="DashboardCore">
				<DOTADashboardBackgroundManager id="DashboardBackgroundManager" override-background="s2r://panorama/layout/dashboard_background_monster_hoard_2026.vxml_c" />
				<Panel id="DashboardBackgroundStatus" hittest="false">
					<DOTAScenePanel id="BackgroundMapStatus" class="BackgroundMapStatus NormalPriority" camera="shot_cameraA" map="scenes/find_match_status" particleonly="true" hittest="false" />
					<DOTAScenePanel id="BackgroundMapStatus_HighPriority" class="BackgroundMapStatus HighPriority" camera="shot_cameraA" map="scenes/find_match_status_high_priority" particleonly="true" hittest="false" />
				</Panel>
				<Panel id="DashboardForeground" hittest="false">
					<PageManager id="DashboardPages" hittest="false" />
					<Panel id="DashboardPagesGuides" hittest="false">
						<Panel id="Guide4x3" hittest="false" />
					</Panel>
					<Panel id="TopBarSecondaryContainer" hittest="false">
						<Panel id="TopBarSecondaryContent" hittest="false" class="Hidden">
							<Panel id="TopBarSecondaryTabs" hittest="false" class="Hidden" />
							<Panel id="TopBarSearch">
								<Panel id="TopBarSearchBackground" />
								<Panel id="TopBarSearchContainer">
									<Panel id="SearchLoading" class="Spinner" />
									<Panel id="TopBarSearchBox">
										<TextEntry id="SearchTextEntry" oninputsubmit="DOTASearchTextSubmitted()" onmovedown="DOTASearchFocusResults()" oncancel="DOTASearchHideResults()" onfocus="DOTASearchTextFocused()" />
										<Button id="SearchButton" onactivate="DOTASearchTextSubmitted()" />
									</Panel>
								</Panel>
							</Panel>
						</Panel>
					</Panel>
					<Button id="DashboardPagesBlocker" hittest="false" onactivate="DOTAClosePlayTab()" />
					<DOTAPlay id="Play" />
					<DOTACustomLobby id="CustomLobby" />
					<Panel id="FriendMenuContainer" hittest="false">
						<DOTAFriendMenu id="FriendMenu" showLobbies="false" showBroadcastingParties="true" showBroadcastingPartiesAsRegularParties="true" />
					</Panel>
					<Panel id="SocialControls" hittest="false">
						<Panel id="FriendlistBottom">
							<Panel id="PartyHasLargeRankSpreadTooltip" class="InfoIcon" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #CompetitiveMMLargeRankSpreadWarning );" />
							<Panel id="OpenPartyContainer">
								<Button id="CurrentPartyVisibilityButton" onactivate="DOTAPartyVisibilityButtonClicked();" onmouseout="DOTAPartyVisibilityButtonMouseOut();" onmouseover="DOTAPartyVisibilityButtonMouseOver();">
									<Panel id="OpenPartyFrame1" class="OpenPartyAnimation" hittest="false" />
									<Panel id="OpenPartyFrame2" class="OpenPartyAnimation" hittest="false" />
									<Panel id="OpenPartyFrame3" class="OpenPartyAnimation" hittest="false" />
								</Button>
							</Panel>
							<Panel id="CurrentPartyContainer">
								<Panel id="CurrentPartyContents">
									<Panel id="CurrentPartyReadyCheck">
										<Panel id="CurrentPartyReadyCheckHeader">
											<Label id="CurrentPartyReadyCheckTitle" text="#DOTA_ReadyCheck" />
											<Panel id="CurrentPartyReadyCheckClockImage" />
											<Label id="CurrentPartyReadyCheckClock" class="MonoNumbersFont" text="{d:time_remaining}" />
											<Label id="CurrentPartyReadyCheckFinished" text="#DOTA_Done" />
										</Panel>
										<Label id="CurrentPartyReadyCheckStatus" text="#DOTA_ReadyCheck_Responses" />
									</Panel>
									<Panel id="CurrentPartyMain">
										<DOTAParty id="CurrentParty" class="CurrentParty" />
										<Button id="PartyOpenMic" onactivate="DOTAPartyOpenMicButtonClicked()" onmouseout="UIHideTextTooltip()">
											<Panel id="PartyOpenMicImage" />
										</Button>
									</Panel>
								</Panel>
								<Panel id="PendingInvitesSection">
									<Button id="PendingInvites" onmouseover="DOTAShowPendingInvitesTooltip()" onmouseout="DOTAHidePendingInvitesTooltip()" onactivate="DOTAShowPendingInvitesContextMenu()">
										<Label id="PendingInvitesLabel" text="+x" />
									</Button>
									<Panel id="PendingInvitesRadialSweepContainer" hittest="false">
										<Panel id="PendingInvitesRadialSweep" class="RadialSweep" hittest="false" />
									</Panel>
								</Panel>
							</Panel>
							<DOTACoachingButton id="CoachingButton" onmouseover="DOTARequestCoachingMenuVisible( true )" onmouseout="DOTARequestCoachingMenuVisible( false )" />
							<Panel id="GuildsContainer">
								<Button id="GuildButton" onactivate="DOTAShowDefaultGuildPage()" onmouseover="DOTARequestGuildStatusVisible( true ); DOTAAcknowledgeViolator( &apos;guilds_violator&apos; )" onmouseout="DOTARequestGuildStatusVisible( false )">
									<DOTAGuildImage id="GuildImage" />
									<Panel id="GuildBannerIcon" />
									<Panel id="GuildFrame" />
								</Button>
								<DOTAViolator id="GuildsViolator" name="guilds_violator">
									<Label text="#DOTA_New" />
								</DOTAViolator>
								<Panel id="GuildNotifications" hittest="false" hittestchildren="false">
									<Panel id="GuildInvitesNotification" class="GuildNotification">
										<Label text="{d:guild_invite_count}" />
									</Panel>
									<Panel id="GuildContractsNotification" class="GuildNotification">
										<Label text="{d:guild_available_contracts_count}" />
									</Panel>
								</Panel>
							</Panel>
						</Panel>
						<Panel id="FriendsButtonContainer">
							<Button id="FriendsButton" onactivate="DOTAFriendsButtonClicked();" onmouseout="DOTAFriendsButtonMouseOut();" onmouseover="DOTAFriendsButtonMouseOver();">
								<Panel id="FriendsButtonContents" />
							</Button>
							<Panel id="OpenPartyNotification">
								<Label id="OpenPartyNotificationNumber" text="3" />
							</Panel>
						</Panel>
					</Panel>
					<Panel id="PlusMenuContainer" hittest="false">
						<DOTAPlusMenu id="PlusMenu" onmouseover="DOTASetPlusMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetPlusMenuVisible( false ) )" />
					</Panel>
					<Panel id="NotificationsContainer" hittest="false">
						<DOTANotificationsMenu id="NotificationsMenu" onmouseover="DOTASetNotificationsMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetNotificationsMenuVisible( false ) )" />
					</Panel>
					<Panel id="RecentArmoryItemsMenuContainer" hittest="false">
						<DOTARecentArmoryItemsMenu id="RecentArmoryItemsMenu" onmouseover="DOTASetRecentArmoryItemsMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetRecentArmoryItemsMenuVisible( false ) )" />
					</Panel>
					<Panel id="ShardsMenuContainer" hittest="false">
						<DOTAShardsMenu id="ShardsMenu" onmouseover="DOTASetShardsMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetShardsMenuVisible( false ) )" />
					</Panel>
					<Panel id="TopBar" hittest="false">
						<Panel id="TopBarStatusBar">
							<Panel id="TopBarStatusMessageContainer">
								<Panel id="TopBarStatusSpinner" class="Spinner" />
								<Label class="AppIdOverrideLabel" text="(APPID OVERRIDE: {d:appid})" unlocalized="true" />
								<Label id="TopBarStatusMessage" class="Hidden" />
							</Panel>
						</Panel>
						<Panel id="TopBarContent" hittest="false">
							<Panel class="TopPixelFix" />
							<Panel id="21x9Hack" />
							<Panel id="TopBarBackground" hittest="false">
								<Panel id="TopBarDefaultBackground" class="TopBarRightBackground" hittest="false" />
								<Panel id="TopBarArmoryBackground" class="TopBarRightBackground" hittest="false" />
								<Panel id="TopBarPlusBackground" class="TopBarRightBackground" hittest="false" />
								<Panel id="TopBarArmoryHover" hittest="false" />
								<Panel id="TopBarPlusHover" hittest="false" />
								<Panel id="TopBarNotificationsHover" hittest="false" />
								<Panel id="TopBarExitHover" hittest="false" />
							</Panel>
							<Panel id="TopBarMainContent" hittest="false">
								<Panel id="TopBarLeftButtons" class="LeftRightFlow">
									<Panel class="TopBarReturnToGame">
										<Button id="DOTAReturnToGameButton" class="TopBarSmallButton" onactivate="DOTAReturnToGame();" />
										<RadioButton id="LeftTopBarPostGame" group="DashboardMainTabs" class="TopBarSmallButton" onactivate="DOTAReturnToPostGame();" />
									</Panel>
									<Button id="DOTASettingsButton" class="ControlIconButton SettingsButton" onactivate="DOTAShowSettingsPopup();" />
									<Button id="DOTASettingsRebornButton" class="ControlIconButton SettingsButton" onactivate="DOTAShowSettingsRebornPopup();" />
									<Panel id="DOTASettingsViolator" class="DOTAViolator SettingsViolator">
										<Panel class="DOTAViolatorOuter" />
										<Panel class="DOTAViolatorInner" />
									</Panel>
									<Panel id="VerticalSeparator" />
									<Panel id="NavigationControls">
										<Button id="NavigateBackButton" onactivate="DOTANavigateBack()" />
										<Button id="NavigateForwardButton" onactivate="DOTANavigateForward()" />
									</Panel>
								</Panel>
								<Panel id="TopBarMainNav" class="LeftRightFlow" hittest="false">
									<RadioButton id="TopBarHome" group="DashboardMainTabs" selected="true" onactivate="DOTAShowHomePage()" onload="DOTAAttachHelpTip( &apos;npe_wizard_dota_logo&apos; );" onselect="DOTAGlobalSceneFireEntityInput( HomeButtonMap, ui_home_embers, start, 1 )" ondeselect="DOTAGlobalSceneFireEntityInput( HomeButtonMap, ui_home_embers, stopplayendcap, 1 )">
										<Panel id="SimpleDotaLogoBackground" />
										<Panel id="SimpleDotaLogo" />
									</RadioButton>
									<RadioButton id="TopBarHeroes" group="DashboardMainTabs" class="TopBarMenuItem" onactivate="DOTAShowPrimaryTabPage( TopBarHeroes );">
										<Label class="TitleFont" text="#DOTA_MainMenu_Heroes" />
									</RadioButton>
									<RadioButton id="TopBarCollection" group="DashboardMainTabs" class="TopBarMenuItem" onactivate="DOTAShowPrimaryTabPage( TopBarCollection )">
										<Label class="TitleFont" text="#DOTA_MainMenu_Armory" />
									</RadioButton>
									<RadioButton id="TopBarWatch" group="DashboardMainTabs" class="TopBarMenuItem" onactivate="DOTAShowPrimaryTabPage( TopBarWatch );" onmouseover="DOTASetWatchMenuVisible( true );" onmouseout="AsyncEvent( 0.0, DOTASetWatchMenuVisible( false ) );">
										<Label class="TitleFont" text="#DOTA_MainMenu_Watch" />
									</RadioButton>
									<RadioButton id="TopBarLearn" group="DashboardMainTabs" class="TopBarMenuItem" onactivate="DOTAShowPrimaryTabPage( TopBarLearn );">
										<Label class="TitleFont" text="#DOTA_MainMenu_Learn" />
									</RadioButton>
									<RadioButton id="TopBarMods" group="DashboardMainTabs" class="TopBarMenuItem" onactivate="DOTAShowPrimaryTabPage( TopBarMods )">
										<Label class="TitleFont" text="#DOTA_MainMenu_Mods" />
									</RadioButton>
								</Panel>
								<Panel id="TopBarRightButtons">
									<Panel id="DevButtons" class="LeftRightFlow">
										<Label class="AppIdOverrideLabel" text="APPID OVERRIDE: {d:appid}" unlocalized="true" />
										<Button id="HideDevButtons" class="BlueButton" onactivate="AddStyle( TopBarRightButtons, HideButtons )">
											<Label text="H" unlocalized="true" />
										</Button>
										<Button id="ZooButton" class="DebugButton" onactivate="DOTAShowControlsLibraryPageTab( Default );" />
										<Button id="ReloadPageButton" class="DebugButton" onactivate="DOTAReloadCurrentPage()" />
										<Button id="GuidesButton" class="DebugButton" onactivate="ToggleStyle( DashboardPagesGuides, Visible )" />
									</Panel>
									<DOTAShardsButton id="ShardsButton" onmouseover="DOTASetShardsMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetShardsMenuVisible( false ) )" />
									<Button id="DOTANotificationButton" class="TopBarSmallButton NoNotifications" onmouseover="DOTASetNotificationsMenuVisible( true ); AddStyle( TopBarNotificationsHover, Hover ); UIHideTextTooltip();" onmouseout="AsyncEvent( 0.0, DOTASetNotificationsMenuVisible( false ) ); RemoveStyle( TopBarNotificationsHover, Hover )">
										<Panel id="NotificationButtonIcon" />
										<Panel class="NotificationButtonAlert" />
										<Panel id="NotificationButtonCount">
											<Label id="NotificationButtonCountLabel" text="{d:dota_notification_count}" />
										</Panel>
									</Button>
									<RadioButton id="TopBarArmory" group="DashboardMainTabs" class="TopBarSmallButton" onactivate="DOTAShowArmory();" onmouseover="DOTASetRecentArmoryItemsMenuVisible( true ); AddStyle( TopBarArmoryHover, Hover ); UIHideTextTooltip();" onmouseout="AsyncEvent( 0.0, DOTASetRecentArmoryItemsMenuVisible( false ) ); RemoveStyle( TopBarArmoryHover, Hover )" />
									<DOTAPlusButton id="TopBarPlus" group="DashboardMainTabs" onmouseover="DOTASetPlusMenuVisible( true )" onmouseout="AsyncEvent( 0.0, DOTASetPlusMenuVisible( false ) )" />
									<Button id="DOTAQuitButton" class="TopBarSmallButton" onactivate="DOTAQuit();" onmouseover="AddStyle( TopBarExitHover, Hover )" onmouseout="RemoveStyle( TopBarExitHover, Hover )" />
								</Panel>
								<DOTAScenePanel id="HomeButtonMap" camera="shot_camera" map="scenes/home_button" onload="DOTASceneFireEntityInput( ui_home_embers, start, 1 )" hittest="false" require-composition-layer="true" particleonly="true" live-mode="high_end_only" />
								<DOTAScenePanel id="PlusButtonParticlesOverlay" camera="shot_camera" map="scenes/dota_plus_card_fx" hittest="false" particleonly="true" />
								<Panel id="TopBarViolators" hittest="false">
									<DOTAViolator id="TopBarLearnViolatorNewPlayer" class="TopBarViolator" hittest="false" hittestchildren="false">
										<Panel class="ViolatorContents">
											<Panel class="ViolatorLeftPoint" />
											<Label text="#DOTA_LearnViolator_New_Player" />
											<Panel class="ViolatorRightPoint" />
										</Panel>
									</DOTAViolator>
								</Panel>
							</Panel>
						</Panel>
						<Panel id="TopBarDescendingContent" hittest="false">
							<Panel id="SearchResults" class="Hidden" onmoveup="DOTASearchFocusText()" oncancel="DOTASearchHideResults()" />
						</Panel>
					</Panel>
				</Panel>
			</Panel>
			<Panel id="InitialDisplayPanelLogo" hittest="false" />
			<DOTAChat id="Chat" chatstyle="dashboard" oncancel="SetInputFocus( DashboardPages )" />
			<Panel id="GuildStatusContainer" hittest="false">
				<DOTAGuildStatus id="GuildStatus" onmouseover="DOTARequestGuildStatusVisible( true )" onmouseout="DOTARequestGuildStatusVisible( false )" />
			</Panel>
			<Panel id="CoachingMenuContainer" hittest="false">
				<DOTACoachingMenu id="CoachingMenu" onmouseover="DOTARequestCoachingMenuVisible( true )" onmouseout="DOTARequestCoachingMenuVisible( false )" />
			</Panel>
			<DOTAPartySearch id="PartySearch" />
			<DOTADashboardPopupManager id="DashboardPopupManager" onpopupsdismissed="SetInputFocus( DashboardPages )" />
			<ToastManager id="ToastManager" hittest="false" toastduration="5.0s" maxtoastsvisible="3" />
			<DOTAHelpTipsManager id="HelpTipsManager" oncancel="DropInputFocus()" />
			<DOTAContextMenuManager id="ContextMenuManager" />
			<DOTATooltipManager id="Tooltips" hittest="false" />
			<Panel id="SteamNotificationsPlaceholder" hittest="false" />
			<Image id="DebugForegroundOverlay" hittest="false" />
		</Panel>
	</DOTADashboard>
</root>
`,h=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_shared.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_home.vcss_c" />
		<include src="s2r://panorama/styles/friend_menu.vcss_c" />
		<include src="s2r://panorama/styles/friend_menu_home.vcss_c" />
		<include src="s2r://panorama/styles/frontpage_shared.vcss_c" />
	</styles>
	<DOTAHomePage class="DashboardPage" hittest="false" onnavigatedto="DOTASetFriendsMenuVisible( true )" onnavigatedaway="DOTASetFriendsMenuVisible( false )" dashboardclass="OnHomePage">
		<Panel id="FullscreenVideoContainer" hittest="false" />
		<Panel id="StatLine" class="LeftRightFlow">
			<DOTAAntiAddictionBadge class="StatLineContainer" />
		</Panel>
		<Panel id="TodayPages" hittest="false">
			<Panel id="RightColumn" hittest="false">
				<DOTAFrontpageContents id="FrontpageContents" />
			</Panel>
		</Panel>
	</DOTAHomePage>
</root>
`,g=`@define firstRow: 0px;
@define secondRow: 250px;
@define thirdRow: 500px;
.TopCell {
    y: firstRow;
}

.MiddleCell {
    y: secondRow;
}

.BottomCell {
    y: thirdRow;
}

.VisibleWhenBattlePassOwned {
    visibility: collapse;
}

.SelfEventActive .VisibleWhenBattlePassOwned {
    visibility: visible;
}

.SelfEventActive .HideWhenBattlePassOwned {
    visibility: collapse;
}

.VisibleWhenCountdownActive {
    width: 100%;
    height: 100%;
    visibility: collapse;
}

.VisibleWhenCountdownActive.CountdownActive {
    visibility: visible;
}

#BattleCup,
.ShowWeekendTourneyCell #LastMatch {
    visibility: collapse;
}

.ShowWeekendTourneyCell #BattleCup {
    visibility: visible;
}

.ShowWeekendTourneyCell #BattleCup.DDBPromoActive {
    visibility: collapse;
}

#TriviaGame {
    opacity: 0;
    transition-property: opacity;
    transition-duration: 0.4s;
}

.TriviaVisible #TriviaGame {
    opacity: 1;
}

.TriviaVisible #UpcomingEvents {
    visibility: collapse;
}

#FeaturedGameModeActiveCell.CellCollapsed {
    visibility: collapse;
}

.BattleStatsCell {
    visibility: collapse;
    margin-top: 32px;
    width: 354px;
    height: 284px;
}

.PlusSubscriber .BattleStatsCell {
    visibility: visible;
}

#MonsterHunterCell {
    visibility: collapse;
}

#MonsterHunterCell.MonsterHunterEventNotEnded {
    visibility: visible;
}
`,_=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/frontpage_shared.vcss_c" />
		<include src="s2r://panorama/styles/frontpage_contents.vcss_c" />
	</styles>
	<scripts>
		<include src="s2r://panorama/scripts/util.vts" />
		<include src="s2r://panorama/scripts/sequence_actions.vts" />
		<include src="s2r://panorama/scripts/dota_sequence_actions.vts" />
	<\/scripts>
	<DOTAFrontpageContents>
		<DOTAFrontpageCellDarkCarnival class="FrontpageCell TopCell TallCell" />
		<CustomLayoutPanel class="FrontpageCell BottomCell" id="QuarteroCell" layout="s2r://panorama/layout/banners/front_page_seasonal_reward_line.vxml_c" />
	</DOTAFrontpageContents>
</root>
`,v=`
DOTAFrontpageLastMatch {
    width: 100%;
    height: 100%;
    background-color: gradient(linear, 100% 0%, 100% 100%, from(#192229), to(#000000));
    transition-property: background-color;
    transition-duration: 0.25s;
    transition-timing-function: ease-in;
}

DOTAFrontpageLastMatch:hover {
    background-color: gradient(linear, 100% 0%, 100% 100%, from(#293640), to(#000000));
}

DOTAFrontpageLastMatch:hover .DOTATodayCellHeader {
    color: white;
}

DOTAFrontpageLastMatch:hover #Items {
    saturation: 1;
    wash-color: white;
    brightness: 1;
}

#HeroBlurBackground,
#Date,
#Time,
#Details,
#ItemsHeader,
#Items {
    transition-property: opacity;
    transition-duration: 0.25s;
    transition-timing-function: ease-in;
    opacity: 1;
}

.DataPending #HeroBlurBackground,
.DataPending #Date,
.DataPending #Time,
.DataPending #Details,
.DataPending #ItemsHeader,
.DataPending #Items {
    opacity: 0;
}

.CarouselSelected #Time,
.DataPending.CarouselSelected #Time {
    opacity: 0;
}

#Header {
    flow-children: right;
}

#Details {
    margin-top: 20px;
    flow-children: right;
    horizontal-align: left;
    margin-left: 32px;
}

#Details Label {
    text-transform: uppercase;
    letter-spacing: 1px;
}

#HeroMovieContainer {
    width: 80px;
    height: 80px;
    box-shadow: #00000066 0px 0px 6px 0px;
    margin-left: 0px;
    margin-right: 12px;
    margin-top: 4px;
    overflow: clip;
    opacity-mask: url("s2r://panorama/images/masks/softedge_box_sharper_png.vtex");
    z-index: 1;
}

#HeroBlurBackground {
    width: 120px;
    height: 160px;
    blur: gaussian(3);
    margin-left: -20px;
    margin-right: 12px;
    margin-top: -28px;
    opacity-mask: url("s2r://panorama/images/masks/heromovie_blur_mask_psd.vtex");
    saturation: 0.35;
    brightness: 1.5;
    contrast: 0.8;
    wash-color: #69b2db;
}

#Hero {
    width: 120px;
    height: 160px;
    margin-left: -20px;
    margin-top: -32px;
}

#HeroName {
    color: #ffffff;
    font-size: 18px;
    text-transform: uppercase;
    letter-spacing: 1px;
}

#TextDetails {
    flow-children: down;
}

.SmallerDetails {
    flow-children: right;
}

Label.StatCategory {
    color: #666666;
    text-transform: uppercase;
    font-size: 12px;
    min-width: 80px;
}

Label.StatValue {
    color: #cccccc;
    font-size: 12px;
}

Label.StatValue.Green {
    text-shadow: 0px 0px 12px 1 #39be4a;
    color: #88ff88;
}

Label.StatValue.Red {
    text-shadow: 0px 0px 12px 1 #bd1831;
    color: #dd4422;
}

#Win,
#Loss,
#NotScored {
    visibility: collapse;
}

.IsWin #Win,
.IsLoss #Loss,
.IsNotScored #NotScored {
    visibility: visible;
}

#Items {
    flow-children: right;
    horizontal-align: center;
    saturation: 0.95;
    brightness: 0.75;
    transition-property: wash-color, saturation, brightness;
    transition-duration: 0.25s;
    transition-timing-function: ease-in;
}

#ItemsHeader {
    margin-left: 32px;
    margin-top: -28px;
    color: white;
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.ItemImage {
    width: 32px;
    height: 32px;
    margin-left: 8px;
    margin-right: 8px;
    border: 1px solid #19313e;
    background-color: #192229;
}

.DateTimeLabel {
    color: #888888;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-top: 5px;
    width: fill-parent-flow(1);
    text-align: right;
    padding-right: 8px;
}

#RecentGames {
    horizontal-align: right;
    text-align: center;
    vertical-align: bottom;
    margin-bottom: 6px;
    margin-right: 16px;
}

#RecentGames Label {
    color: #528ea5;
    text-transform: uppercase;
    font-size: 14px;
    letter-spacing: 2px;
    transition-property: color;
    transition-duration: 0.25s;
    transition-timing-function: ease-in-out;
}

#RecentGames:hover Label {
    color: #62c3d2;
}

#RecentGames:hover .PanelSlideThumbArrow {
    transform: translateX(0px) scaleX(-1);
    wash-color: #62c3d2;
}

.PanelSlideThumbArrow {
    width: 11px;
    height: 11px;
    transform: translateX(3px) scaleX(-1);
    wash-color: #528ea5;
    vertical-align: top;
    margin-top: 2px;
}
`,y=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/frontpage_shared.vcss_c" />
		<include src="s2r://panorama/styles/events/dark_carnival/dark_carnival_shared.vcss_c" />
		<include src="s2r://panorama/styles/banners/front_page_dark_carnival.vcss_c" />
	</styles>
	<scripts>
		<include src="s2r://panorama/scripts/util.vts" />
		<include src="s2r://panorama/scripts/sequence_actions.vts" />
		<include src="s2r://panorama/scripts/events/dark_carnival_robot_treasure_carousel.vts" />
		<include src="s2r://panorama/scripts/dashboard_dark_carnival.vts" />
	<\/scripts>
	<DOTAFrontpageCellDarkCarnival class="FrontPageDarkCarnivalCell" onactivate="DOTAShowDarkCarnivalOverworldPage( 11 )">
		<DOTAScenePanel id="DarkCarnivalDashboard" class="DarkCarnivalDashboard" onload="RunPageAnimation();" map="maps/events/dark_carnival/dark_carnival_dashboard" hittest="true" squarePixels="true" particleonly="false" renderdeferred="true" deferredalpha="false" camera="versus_camera" light="dashboard_light" antialias="true" rotateonmousemove="true" yawmin="0" yawmax="0" pitchmin="0" pitchmax="0" />
		<Panel class="TopShadow" />
		<Panel class="BottomShadow" />
		<Panel class="DarkCarnivalLogoContainer">
			<Image class="DarkCarnivalLogo en" src="s2r://panorama/images/events/dark_carnival/logos/dark_carnival_emblem_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
			<Image class="DarkCarnivalLogo cn" src="s2r://panorama/images/events/dark_carnival/logos/dark_carnival_emblem_cn_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
			<Image class="SubtitleRope Left" src="s2r://panorama/images/events/dark_carnival/logos/subtitle_rope_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
			<Image class="SubtitleRope Right" src="s2r://panorama/images/events/dark_carnival/logos/subtitle_rope_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
			<Panel class="SubtitleContainer">
				<Image class="SubtitleBackground" src="s2r://panorama/images/events/dark_carnival/logos/subtitle_container_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
				<Label class="TitleSmall EventSubtitle" text="#DOTA_DarkCarnival_MidnightRun" />
			</Panel>
		</Panel>
		<Panel class="CellContents">
			<Label class="EventSummary" text="#DOTA_DarkCarnival_FrontPage_SmallEventDescription" />
			<Label class="ProgressAvailableBadge" text="#DOTA_Crownfall_FrontPage_ProgressAvailable" />
		</Panel>
		<Panel class="CellBorder" hittest="false" />
	</DOTAFrontpageCellDarkCarnival>
</root>
`,b=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/frontpage_shared.vcss_c" />
		<include src="s2r://panorama/styles/banners/front_page_seasonal_reward_line.vcss_c" />
	</styles>
	<CustomLayoutPanel class="FrontPageSeasonalRewardLineCell" onactivate="DOTAShowSeasonalRewardsPage( EVENT_ID_FALL_2026 )">
		<Image class="BackgroundImage" src="s2r://panorama/images/events/seasonal/backgrounds/fall_background_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
		<DOTAFrontpageCellSeasonalRewards eventID="EVENT_ID_FALL_2026">
			<Panel class="HeroModelsContainer">
				<DOTAUIEconSetPreview class="HeroModel" id="PremiumReward_Left" hitest="false" hittestchildren="false" activity-modifier="quartero_fall_2026" rotation="-40" zoom="90" itemdef="30450" drawbackground="false" displaymode="loadout" environment="full_body_loadout" require-composition-layer="true" suppress-intro-effects="true" />
				<DOTAUIEconSetPreview class="HeroModel" id="PremiumReward_Right" hitest="false" hittestchildren="false" activity-modifier="quartero_fall_2026" rotation="5" zoom="90" itemdef="31076" drawbackground="false" displaymode="loadout" environment="full_body_loadout" require-composition-layer="true" suppress-intro-effects="true" />
			</Panel>
			<Panel class="Darkness" />
			<Label id="SeasonTitle" class="TitleMedium" html="true" text="#DOTA_Seasonal_Fall_2025_Title" />
			<DOTAEventStatus class="Quartero" eventID="EVENT_ID_FALL_2026" />
			<Panel class="CellContents">
				<Label id="SeasonDescription" class="" html="true" text="#DOTA_Seasonal_Fall_2025_Description" />
				<Panel id="TimeLeft">
					<Label id="TimeLeftLabel" class="TimeLeftLabels" text="#DOTA_Seasonal_Fall_2025_Ends_On" />
					<Label id="TimeLeftDate" class="TimeLeftLabels" text="{t:l:t:m:event_end_date}" />
					<Label id="Completed" class="TimeLeftLabels" text="#DOTA_SeasonPass_Rewards_Ended" />
				</Panel>
				<Label class="ProgressAvailableBadge" text="#DOTA_WeeklyQuests_RewardAvailable" />
			</Panel>
		</DOTAFrontpageCellSeasonalRewards>
		<Panel class="CellBorder" hittest="false" />
	</CustomLayoutPanel>
</root>
`,x=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_shared.vcss_c" />
		<include src="s2r://panorama/styles/hero_stat_icons.vcss_c" />
		<include src="s2r://panorama/styles/collection_shared.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_hero_new_v2.vcss_c" />
		<include src="s2r://panorama/styles/hero_loadout_background_images.vcss_c" />
	</styles>
	<snippets>
		<snippet name="QuickSearchResult">
			<Panel class="QuickSearchResult" onmovedown="DOTAHeroPageV2QuickSearchNextHero()" onmoveup="DOTAHeroPageV2QuickSearchPrevHero()">
				<DOTAHeroImage id="QuickSearchHeroImage" />
				<Label id="QuickSearchHeroName" class="TitleMedium LighterGreyText" text="{g:dota_hero_name:hero_id}" />
				<Panel class="SearchResultBorder" />
			</Panel>
		</snippet>
	</snippets>
	<DOTAHeroPageNewV2 class="DashboardPage CanRandomize" hidebackground="true" oncancel="DOTASetCurrentDashboardPageFullscreen( false ); DOTAPageHeroV2FullScreenToggled();">
		<Panel id="HeroLoadoutBackgroundImageContainer" hittest="false">
			<Image id="HeroLoadoutBackgroundImage" hittest="false" />
			<Panel class="DarkEdges" hittest="false" />
		</Panel>
		<Panel class="EquippedBackgroundShard" />
		<Panel id="HeroSceneGroup" hittest="false">
			<Label class="ExitFullScreenLabel BodyMedium LightestGreyText" text="#DOTA_ExitFullscreen" />
			<Panel id="HeroSceneBody" hittest="false">
				<DOTALargeModelLoadout id="FocusedHeroSetPreview" hittest="false" />
				<DOTAPersonaSelector id="PersonaSelector" />
				<Panel class="CurrentSetInfoContainer" hittest="false">
					<DOTASetPreviewControls id="SetPreviewControls" hittest="false" />
				</Panel>
			</Panel>
			<Panel class="FootRuler" />
		</Panel>
		<DOTAHeroModelOverlay id="FocusedHeroSetPreviewOverlay" />
		<Panel id="HeroPageContent" hittest="false">
			<Panel id="HeroName">
				<Label class="TitleExtraLarge" text="{S:selected_hero_name}" />
				<Panel class="AssignStickerButton LeftRightFlow">
					<Panel class="StickerOutline" id="StickerOutline" onactivate="DOTAShowHeroStickers()" onmouseover="UIShowTextTooltip( #DOTA_StickerHero_AssignSticker )" onmouseout="UIHideTextTooltip()" onload="DOTAAttachHelpTip( &apos;hero_sticker&apos; )" />
					<Panel onmouseover="$(&apos;#HeroName&apos;).AddClass(&apos;ShowEdit&apos;);" onmouseout="$(&apos;#HeroName&apos;).RemoveClass(&apos;ShowEdit&apos;);">
						<DOTAUIEconSetPreview id="AssignedSticker" class="HideStickerbacks" stickercamera="sticker_camera_Close" rotateonmousemove="true" rotationlimits="1.5 -1.5 1.5 -1.5" stickeranim="stock_idle" yawaxis="pitch" pitchaxis="roll" stickermap="scenes/stickers/sticker_basic_locked" />
						<Panel id="EditButton" onactivate="DOTAShowHeroStickers()" onmouseover="UIShowTextTooltip( #DOTA_StickerHero_ReplaceSticker )" onmouseout="UIHideTextTooltip()" />
					</Panel>
				</Panel>
			</Panel>
			<Panel id="LeftColumn" hittest="false">
				<Panel class="HeroInfo" hittest="false">
					<Panel id="HeroDescription">
						<Panel id="PrimaryAttribute" />
						<Panel class="PrimaryAttributeStandin" />
						<Panel id="HeroComplexity">
							<Panel class="HeroComplexityPip" id="HeroComplexityPip1" />
							<Panel class="HeroComplexityPip" id="HeroComplexityPip2" />
							<Panel class="HeroComplexityPip" id="HeroComplexityPip3" />
						</Panel>
						<Panel class="AttackTypeContainer">
							<Label class="LabelMedium LightestGreyText Opacity_50" text="#DOTA_HeroGrid_OptionCategory_AttackType" />
							<Panel id="HeroAttackTypeIcon" />
						</Panel>
						<Panel class="HeroRolesContainer">
							<Label class="LabelMedium LightestGreyText Opacity_50" text="#DOTA_HeroGrid_OptionCategory_Tags" />
							<Panel id="HeroRoles" />
						</Panel>
					</Panel>
					<Panel class="HeroActions">
						<Panel id="HeroAbilities" />
					</Panel>
					<Panel class="FakeItemAbilitiesContainer">
						<Image class="FakeItemsContainerBackground" src="s2r://panorama/images/hud/fake_items_container_png.vtex" scaling="stretch-to-fit-preserve-aspect" />
						<Panel id="FakeItemAbilities" />
					</Panel>
				</Panel>
				<Panel class="SummaryHeroRolesContainer" hittest="false">
					<DOTAHeroRoles id="HeroRoleDetails1" class="ColumnLayout AboutContentBlock HeroRoleDetails" />
				</Panel>
				<Panel id="HeroStatsSummaryContainer">
					<Panel class="HeroStatsLeftCol" onmouseover="DOTAShowAttributesHelpTooltip()" onmouseout="DOTAHideAttributesHelpTooltip()">
						<Panel class="AttributeContainer">
							<Label class="AttributeTitle LabelSmall LightestGreyText Opacity_40" text="#DOTA_HeroStats_Strength_Name" />
							<Panel class="LeftRightFlow">
								<Panel class="HeroStatsIcon StrengthIcon" />
								<Label class="AttributeValue TitleSmall LightestGreyText" text="#DOTA_HeroLoadout_StrengthAttributeShort" />
							</Panel>
						</Panel>
						<Panel class="AttributeContainer">
							<Label class="AttributeTitle LabelSmall LightestGreyText Opacity_40" text="#DOTA_HeroStats_Agility_Name" />
							<Panel class="LeftRightFlow">
								<Panel class="HeroStatsIcon AgilityIcon" />
								<Label class="AttributeValue TitleSmall LightestGreyText" text="#DOTA_HeroLoadout_AgilityAttributeShort" />
							</Panel>
						</Panel>
						<Panel class="TopBottomFlow">
							<Label class="AttributeTitle LabelSmall LightestGreyText Opacity_40" text="#DOTA_HeroStats_Intelligence_Name" />
							<Panel class="LeftRightFlow">
								<Panel class="HeroStatsIcon IntelligenceIcon" />
								<Label class="AttributeValue TitleSmall LightestGreyText" text="#DOTA_HeroLoadout_IntelligenceAttributeShort" />
							</Panel>
						</Panel>
					</Panel>
					<Panel class="HeroStatsRightCol" hittest="false" onmouseover="DOTAShowDerivedStatsTooltip()" onmouseout="DOTAHideDerivedStatsTooltip()">
						<Panel class="DerivedStatsContainer">
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_HeroStats_Damage_Name )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon DamageIcon" />
								<Label class="AttributeNumbers" text="{d:damage_min} - {d:damage_max}" />
							</Panel>
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_HeroStats_Armor_Name )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon ArmorIcon" />
								<Label class="AttributeNumbers" text="{s:armor}" />
							</Panel>
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_HeroStats_MovementSpeed_Name )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon MovementSpeedIcon" />
								<Label class="AttributeNumbers" text="{d:movement_speed}" />
							</Panel>
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_DerivedStatsHelp_Tooltip_BaseAttackTime )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon BaseAttackTimeIcon" />
								<Label class="AttributeNumbers" text="{s:attack_rate}" />
							</Panel>
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_DerivedStatsHelp_Tooltip_AttackSpeed )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon BaseAttackSpeedIcon" />
								<Label class="AttributeNumbers" text="{d:base_attack_speed}" />
							</Panel>
							<Panel class="DerivedStat" onmouseover="UIShowTextTooltip( #DOTA_DerivedStatsHelp_Tooltip_AttackRange )" onmouseout="UIHideTextTooltip()">
								<Panel class="HeroStatsIcon AttackRangeIcon" />
								<Label class="AttributeNumbers" text="{d:attack_range}" />
							</Panel>
						</Panel>
						<Panel class="HealthManaContainer" onmouseover="UIShowCustomLayoutTooltip( HeroHealthManaHelp, file://{resources}/layout/tooltips/tooltip_hero_stats_help_healthmana.xml )" onmouseout="UIHideCustomLayoutTooltip( HeroHealthManaHelp )">
							<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MaxHealth_Name" />
							<Panel class="HeroResourceRow Health">
								<Label class="MaxResource TitleSmall" text="{d:max_health}" />
								<Label class="ResourceRegen LabelMedium" text="+{s:health_regen}" />
							</Panel>
							<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MaxMana_Name" />
							<Panel class="HeroResourceRow Mana">
								<Label class="MaxResource TitleSmall" text="{d:max_mana}" />
								<Label class="ResourceRegen LabelMedium" text="+{s:mana_regen}" />
							</Panel>
						</Panel>
					</Panel>
				</Panel>
				<Panel class="ActionButtonsContainer" hittest="false">
					<Button id="FullscreenButton" class="ButtonPrimary DarkGrey" onmouseover="UIShowTextTooltip( &apos;#DOTAUI_FullscreenHero&apos; )" onmouseout="UIHideTextTooltip()" onactivate="DOTASetCurrentDashboardPageFullscreen( true ); DOTAPageHeroV2FullScreenToggled();">
						<Image src="s2r://panorama/images/control_icons/24px/full_screen.vsvg" />
					</Button>
					<Button id="DebutToolButton" class="ButtonPrimary DarkGrey" onmouseover="UIShowTextTooltip( &apos;#DOTAUI_DebutTool&apos; )" onmouseout="UIHideTextTooltip()" onactivate="DOTAPageHeroV2ShowDebutTool();">
						<Image src="s2r://panorama/images/control_icons/24px/debut_tool.vsvg" />
					</Button>
					<Panel class="DemoContainer">
						<DemoModeButton id="DemoHeroButton" category="#DOTA_HeroLoadout_HeroFilterName" onactivate="DOTAPageHeroV2DemoHero()" />
					</Panel>
				</Panel>
				<Panel id="ChangeModelTabsContainer">
					<Panel class="FadedDash FadeRight" />
					<Panel class="LeftRightFlow">
						<Label class="LabelMedium LightestGreyText Opacity_50 VerticalCenter" text="#DOTA_Loadout_ModelSwitcherLabel" />
						<Panel id="ChangeModelTabs" class="TabGroupContainer" />
					</Panel>
				</Panel>
				<Panel id="NewSetArrivalCapsuleContainer">
					<Panel class="NewSetArrivalCapsule">
						<Panel class="NewSetArrivalCapsuleContent">
							<Panel class="NewArrivalBadge">
								<Label class="LabelMedium" text="#DOTA_Loadout_NewlyAddedSet_NewSetLabel" />
								<Panel class="NewArrivalBadgeEdge" />
							</Panel>
							<Label class="NewSetArrivalSetName BodyMedium LighterGreyText" text="Stranger in the wandering forest" />
						</Panel>
						<Panel class="NewSetArrivalModelContainer" hittest="false">
							<Panel class="NewSetArrivalModel">
								<Label class="LabelSmall Opacity_40 VerticalCenter HorizontalCenter" text="Set model here" />
							</Panel>
						</Panel>
					</Panel>
					<Label class="NewSetArrivalTreasureName LabelSmall Opacity_40" text="#DOTA_Loadout_NewlyAddedSet_PartOfTreasure" />
				</Panel>
			</Panel>
			<Panel id="MiddleColumn" hittest="false">
				<Panel class="BackgroundShadow Short" hittest="false" />
				<Panel id="SetPanel" hittest="false">
					<Panel class="SetGroupTitleContainer">
						<Label class="BrowseSetsLabel LabelLarge LightestGreyText VerticalCenter HorizontalCenter" text="#DOTA_Loadout_BrowseSetsLabel" />
					</Panel>
				</Panel>
			</Panel>
			<Panel id="RightColumn" hittest="false">
				<DOTAHeroBadge id="HeroBadge" badgestyle="model" />
				<Panel id="HeroLevelBarContainer" hittest="false">
					<Panel class="HeroLevelBarMain" onactivate="DOTAShowHeroPageV2ProgressionCurrentHero()">
						<Panel id="LevelProgressContainer">
							<Panel class="LeftRightFlow">
								<Panel class="HeroLevelBarLockIcon" onmouseover="UIShowTextTooltip( &apos;#DOTA_Plus_HeroBadgeInfo&apos; )" onmouseout="UIHideTextTooltip()" />
								<Label class="SectionTitle LightestGreyText LabelLarge VerticalCenter" text="#DOTA_Plus_LevelProgress" />
								<Image class="SectionTitleArrow" src="s2r://panorama/images/control_icons/24px/chevron_right.vsvg" />
							</Panel>
							<Panel class="FillWidth" />
							<Panel id="NextHeroLevelRewards">
								<Panel id="NextHeroLevelRewardsList" />
							</Panel>
						</Panel>
						<ProgressBar id="HeroLevelProgress" />
						<Panel class="LevelProgressXPValuesContainer">
							<Label class="CurrentLevelXPLabel LabelMedium TierName" text="#DOTA_Plus_CurrentLevelXP" />
							<Label class="NextLevelXPLabel LabelMedium LighterGreyText Opacity_80" text="/" />
							<Label class="NextLevelXPLabel LabelMedium LighterGreyText Opacity_80" text="#DOTA_Plus_ToNextLevelXP" />
						</Panel>
					</Panel>
				</Panel>
				<DOTAPersonaSelector id="PersonaSelector2" />
				<Panel id="EquippedSetDetailsContainer" hittest="false">
					<Image class="EquippedArmoryIcon" src="s2r://panorama/images/control_icons/24px/armory.vsvg" />
					<Panel class="SetNumberContainer">
						<Label class="EquippedLabel VerticalCenter LabelLarge LightestGreyText" text="#DOTA_Loadout_Equipped" />
					</Panel>
					<Label id="EquippedSetName" class="LightestGreyText" text="{s:hero_set_name}" />
					<Label class="SetRarityLabel LabelSmall LighterGreyText" text="{s:hero_set_rarity}" />
					<Panel id="StylesPanel">
						<Label class="LabelMedium LighterGreyText Opacity_60" text="#DOTA_Loadout_StyleLabel" />
						<Panel id="StyleSelector1" class="LeftRightFlow" />
					</Panel>
					<Panel id="EquippedSetSlotsContainer" />
					<Panel id="ViewSetsButtonContainer">
						<Button id="ViewSetsButton" class="ButtonPrimary Large LightGrey" onactivate="DOTAPageHeroV2EnterCustomize(-10)">
							<Label text="#DOTA_Customize" />
						</Button>
					</Panel>
					<Label id="NotPublicLabel" class="BodySmall" text="#DOTA_Loadout_NotInPublic" />
				</Panel>
			</Panel>
		</Panel>
		<Button id="ViewArmoryButton" class="ButtonPrimary DarkGrey" onactivate="DOTAPageHeroV2ViewInArmory()">
			<Label text="#DOTA_Loadout_ViewInArmoryLabel" />
		</Button>
		<Panel id="HeroCustomize">
			<DOTACosmeticPicker id="CosmeticPicker" />
			<Button class="DoneCustomizingButton ButtonPrimary LightGrey" onactivate="DOTAPageHeroV2ExitCustomize();">
				<Image src="s2r://panorama/images/control_icons/24px/x_close.vsvg" />
			</Button>
		</Panel>
		<Panel id="TabContents">
			<Panel id="TabContentsHeaderContainer" class="TabContentsHeaderContainer">
				<Label class="LabelMedium TabContentsHeroName" text="{S:selected_hero_name}" />
				<Label class="TitleLarge TabContentsHeader" text="{s:selected_tab_title}" />
			</Panel>
			<Panel id="TabContentsContainer" class="TabContentsContainer">
				<DOTAPlusHeroPageV2 id="ProgressionTabContents" class="HeroPageSubTab" />
				<DOTALoadoutHeroStatsV2 id="StatsTabContents" class="HeroPageSubTab" />
				<Panel id="GuidesTabContents" class="HeroPageSubTab">
					<DOTAGuideBrowser id="GuideBrowser" class="HeroMode" />
					<Panel id="GuidesButtonsContainer">
						<Button id="GoToGuideBuilderButton" class="ButtonBevel GoToBuideBuilderButton">
							<Label text="#DOTA_HeroGuide_GoToGuideBuilder" />
							<Image src="s2r://panorama/images/control_icons/24px/arrow_top_right.vsvg" />
						</Button>
					</Panel>
				</Panel>
				<DOTALoadoutHeroStatsPlusV2 id="GlobalStatsContents" class="HeroPageSubTab" />
				<Panel id="AboutTabContents" class="HeroPageSubTab DarkGreyPanel">
					<Panel class="HeroPortraitContainer">
						<Panel id="HeroBackgroundImage" />
						<Panel class="HeroBackgroundImageOverlay" />
						<Panel class="BaseModelHeroShadow" />
						<DOTAScenePanel id="AboutHeroScenePanel" />
					</Panel>
					<Panel class="InfoColumn">
						<Label id="HeroOverview" class="BodyLarge LighterGreyText AboutContentBlock" text="{s:hero_hype}" html="true" />
						<Panel class="DividerDash" />
						<Label class="AboutContentBlock LabelLarge LightestGreyText" text="#DOTA_HeroLoadout_Roles" />
						<DOTAHeroRoles id="HeroRoleDetails2" class="ColumnLayout AboutContentBlock HeroRoleDetails" />
						<Panel class="DividerDash" />
						<Label class="AboutContentBlock LabelLarge LightestGreyText" text="#DOTA_HeroLoadout_Biography" />
						<Label id="HeroLore" class="AboutContentBlock BodyMedium LightGreyText" html="true" />
					</Panel>
					<Panel id="HeroStats">
						<Panel class="HeroStatsColumn">
							<Panel class="HeroStatsSection" onmouseover="DOTAShowAttributesHelpTooltip()" onmouseout="DOTAHideAttributesHelpTooltip()">
								<Label class="HeroStatsHeader LabelMedium" text="#DOTA_HeroStats_Castegory_Attributes" />
								<Panel class="HeroAttributeStatsRow">
									<Panel class="HeroStatsIcon StrengthIcon" />
									<Label class="TitleMedium LightestGreyText" text="#DOTA_HeroLoadout_StrengthAttributeBase" />
									<Label class="BodyMedium" text="#DOTA_HeroLoadout_StrengthAttributePerLevel" />
								</Panel>
								<Panel class="HeroAttributeStatsRow">
									<Panel class="HeroStatsIcon AgilityIcon" />
									<Label class="TitleMedium LightestGreyText" text="#DOTA_HeroLoadout_AgilityAttributeBase" />
									<Label class="BodyMedium" text="#DOTA_HeroLoadout_AgilityAttributePerLevel" />
								</Panel>
								<Panel class="HeroAttributeStatsRow">
									<Panel class="HeroStatsIcon IntelligenceIcon" />
									<Label class="TitleMedium LightestGreyText" text="#DOTA_HeroLoadout_IntelligenceAttributeBase" />
									<Label class="BodyMedium" text="#DOTA_HeroLoadout_IntelligenceAttributePerLevel" />
								</Panel>
							</Panel>
							<Panel class="DividerDash Shorter" />
							<Panel class="HeroStatsSection" onmouseover="UIShowCustomLayoutTooltip( HeroAttackHelp, file://{resources}/layout/tooltips/tooltip_hero_stats_help_attack.xml )" onmouseout="UIHideCustomLayoutTooltip( HeroAttackHelp )">
								<Label class="HeroStatsHeader LabelMedium" text="#DOTA_HeroStats_Castegory_Attack" />
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_Damage_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon DamageIcon" />
										<Label class="TitleSmall" text="{d:damage_min} - {d:damage_max}" />
									</Panel>
								</Panel>
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_DerivedStatsHelp_Tooltip_BaseAttackTime" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon BaseAttackTimeIcon" />
										<Label class="TitleSmall" text="{s:attack_rate}" />
									</Panel>
								</Panel>
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_AttackRange_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon AttackRangeIcon" />
										<Label class="TitleSmall" text="{d:attack_range}" />
									</Panel>
								</Panel>
								<Panel id="ProjectileSpeedRow" class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_ProjectileSpeed_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon ProjectileSpeedIcon" />
										<Label class="TitleSmall" text="{d:projectile_speed}" />
									</Panel>
								</Panel>
							</Panel>
						</Panel>
						<Panel class="HeroStatsColumn">
							<Panel class="HeroStatsSection" onmouseover="UIShowCustomLayoutTooltip( HeroDefenseHelp, file://{resources}/layout/tooltips/tooltip_hero_stats_help_defense.xml )" onmouseout="UIHideCustomLayoutTooltip( HeroDefenseHelp )">
								<Label class="HeroStatsHeader LabelMedium" text="#DOTA_HeroStats_Castegory_Defense" />
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_Armor_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon ArmorIcon" />
										<Label class="TitleSmall" text="{s:armor}" />
									</Panel>
								</Panel>
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MagicResistance_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon MagicResistIcon" />
										<Label class="TitleSmall" text="{s:magic_resistance}%" />
									</Panel>
								</Panel>
							</Panel>
							<Panel class="DividerDash" />
							<Panel class="HeroStatsSection" onmouseover="UIShowCustomLayoutTooltip( HeroMobilityHelp, file://{resources}/layout/tooltips/tooltip_hero_stats_help_mobility.xml )" onmouseout="UIHideCustomLayoutTooltip( HeroMobilityHelp )">
								<Label class="HeroStatsHeader LabelMedium" text="#DOTA_HeroStats_Castegory_Mobility" />
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MovementSpeed_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon MovementSpeedIcon" />
										<Label class="TitleSmall" text="{d:movement_speed}" />
									</Panel>
								</Panel>
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_TurnRate_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon TurnRateIcon" />
										<Label class="TitleSmall" text="{s:turn_rate}" />
									</Panel>
								</Panel>
								<Panel class="HeroStatsRow">
									<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_SightRange_Name" />
									<Panel class="HeroStatsValueRow">
										<Panel class="HeroStatsIcon SightRangeIcon" />
										<Label class="TitleSmall" text="{d:day_sight_range} / {d:night_sight_range}" />
									</Panel>
								</Panel>
							</Panel>
							<Panel class="DividerDash" />
							<Panel class="HeroStatsSection" onmouseover="UIShowCustomLayoutTooltip( HeroHealthManaHelp, file://{resources}/layout/tooltips/tooltip_hero_stats_help_healthmana.xml )" onmouseout="UIHideCustomLayoutTooltip( HeroHealthManaHelp )">
								<Label class="HeroStatsHeader LabelMedium" text="#DOTA_HeroStats_Castegory_HealthMana" />
								<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MaxHealth_Name" />
								<Panel class="HeroResourceRow Health">
									<Label class="MaxResource TitleSmall" text="{d:max_health}" />
									<Label class="ResourceRegen LabelMedium" text="+{s:health_regen}" />
								</Panel>
								<Label class="LabelSmall StatValueLabel" text="#DOTA_HeroStats_MaxMana_Name" />
								<Panel class="HeroResourceRow Mana">
									<Label class="MaxResource TitleSmall" text="{d:max_mana}" />
									<Label class="ResourceRegen LabelMedium" text="+{s:mana_regen}" />
								</Panel>
							</Panel>
						</Panel>
					</Panel>
				</Panel>
				<Panel id="ChangesTabContents" class=" HeroPageSubTab DarkGreyPanel">
					<DOTAUIHeroPatchNotesHistory id="HeroPatchNotes" />
				</Panel>
			</Panel>
		</Panel>
		<DOTAHeroQuickSearch id="HeroQuickSearch" />
		<Button id="FullscreenCloseButton" onactivate="DOTASetCurrentDashboardPageFullscreen( false ); DOTAPageHeroV2FullScreenToggled();" />
		<Panel class="LeftHitArea" onmouseover="$(&apos;#FullscreenCloseButton&apos;).SetHasClass(&apos;Show&apos;, true);" onmouseout="$(&apos;#FullscreenCloseButton&apos;).SetHasClass(&apos;Show&apos;, false );" />
	</DOTAHeroPageNewV2>
</root>
`,S={name:`Диковинки Квортеро`,layout:`s2r://panorama/layout/dashboard_background_seasonal_reward_line_fall_2026.vxml_c`,title:`#DOTA_Seasonal_Quartero_Title`,logo:`s2r://panorama/images/events/seasonal/artwork/quartero_logo_portrait_fall_png.vtex`},C=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_shared.vcss_c" />
		<include src="s2r://panorama/styles/showcase/showcase_shared.vcss_c" />
		<include src="s2r://panorama/styles/showcase/dashboard_page_showcase.vcss_c" />
	</styles>
	<scripts>
		<include src="s2r://panorama/scripts/showcase/dashboard_page_showcase.vjs_c" />
	<\/scripts>
	<DOTAShowcasePage class="DashboardPage">
		<AsyncDataPanel class="ShowcaseData" state="{d:showcase_state}" loading-text="#DOTA_Showcase_Loading" error-text="#DOTA_Showcase_LoadFailed">
			<Panel class="AsyncSuccessContainer ShowcaseMain">
				<DOTAShowcaseContents id="ShowcaseContents" />
			</Panel>
		</AsyncDataPanel>
		<Panel id="HeaderNameContainer" hittest="false">
			<Panel class="LeftRightFlow FullWidth FullHeight" hittest="false">
				<DOTAAvatarImage id="AvatarImage" />
				<DOTARankBadge id="RankBadge" class="RankBadge" />
				<Panel id="ProfileMainCorner" class="TopBottomFlow" hittest="false">
					<Panel class="MainNameLine LeftRightFlow" hittest="false">
						<DOTABattleCupVictoryIcon id="BattleCupVictoryIcon" class="BattleCupVictoryIconLarge" />
						<DOTAEventCrestImage id="FavoriteTeam" />
						<DOTAUserName id="ProfileName" hittestchildren="false" />
						<DOTAUserName id="ProfileNickname" class="ProfileNickname" />
					</Panel>
					<Panel class="StatusLine LeftRightFlow">
						<DOTAUserRichPresence id="UserRichPresence" class="ProfileUserRichPresence" />
						<Panel id="SteamFriends" acceptsfocus="true">
							<Button class="SimpleIconButtonSteam" id="ViewSteamProfile" onactivate="Resolve( &apos;ViewSteamProfile&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_Profile_ViewSteamProfile );">
								<Image id="SteamLogo" src="s2r://panorama/images/profile/icon_steam_psd.vtex" />
								<Label id="FriendsIDLabel" text="#DOTA_Friends_ID" />
							</Button>
							<Label id="FriendsID" text="{s:account_id}" acceptsfocus="true" allowtextselection="true" />
						</Panel>
						<Panel id="PlusStatus" acceptsfocus="true">
							<Image id="PlusLogo" src="s2r://panorama/images/dota_plus/dotaplus_logo_small_png.vtex" />
							<Label id="PlusStatusLabel" text="#dota_Plus_Subscriber" />
						</Panel>
						<Panel id="MemberSince" acceptsfocus="true">
							<Label class="MemberSince" text="#DOTA_Home_Plus_MemberSince" />
							<Label class="MemberDate" text="{T:s:plus_original_start_date}" />
						</Panel>
						<Panel id="ProfileActionButtons">
							<Button id="ActionInviteToParty" class="InviteIconButton" onactivate="Resolve( &apos;DOTAInviteToParty&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_ChatCommand_InviteToParty_Name );" />
							<Button id="ActionViewGuild" class="InviteIconButton" onactivate="Resolve( &apos;DOTAViewUserGuild&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_ViewGuild );" />
							<Button id="ActionInviteToGuild" class="InviteIconButton" onactivate="Resolve( &apos;DOTAInviteUserToGuild&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_InviteToGuild );" />
							<Button class="SimpleIconButton" id="ActionSpectateGame" onactivate="Resolve( &apos;DOTASpectateFriend&apos;, &apos;{s:steam_id}&apos;, false );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_Spectate );">
								<Image src="s2r://panorama/images/profile/icon_spectate_psd.vtex" />
							</Button>
							<Button class="SimpleIconButton" id="ActionSendMessage" onactivate="Resolve( &apos;DOTAChatWithPlayer&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_Profile_SendMessage );">
								<Image src="s2r://panorama/images/profile/icon_send_message_psd.vtex" />
								<Label text="#DOTA_PlayerContextMenu_ChatWithPlayer" />
							</Button>
							<Button class="SimpleIconButton" id="ActionAddFriend" onactivate="Resolve( &apos;AddSteamFriend&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_AddFriend );">
								<Image src="s2r://panorama/images/profile/icon_add_friend_psd.vtex" />
							</Button>
							<Button class="SimpleIconButton" id="ActionRemoveFriend" onactivate="Resolve( &apos;RemoveSteamFriend&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_RemoveFriend );">
								<Image src="s2r://panorama/images/profile/icon_remove_friend_psd.vtex" />
							</Button>
							<Button class="SimpleIconButtonPending" id="ActionAcceptFriendRequest" onactivate="Resolve( &apos;AcceptSteamFriendRequest&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_AcceptFriendRequest );">
								<Image src="s2r://panorama/images/profile/icon_add_friend_psd.vtex" />
							</Button>
							<Button class="SimpleIconButtonPending" id="ActionIgnoreFriendRequest" onactivate="Resolve( &apos;IgnoreSteamFriendRequest&apos;, &apos;{s:steam_id}&apos; );" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_PlayerContextMenu_IgnoreFriendRequest );">
								<Image src="s2r://panorama/images/profile/icon_remove_friend_psd.vtex" />
							</Button>
							<Panel id="FavoriteStatus" class="" onactivate="DOTAShowcaseToggleFavoriteFriend()">
								<Panel id="FavoriteFilled" class="FavoriteIcon" onmouseover="UIShowTextTooltip( #DOTA_Friends_RemoveFromFavoritesLabel )" onmouseout="UIHideTextTooltip()" />
								<Panel id="FavoriteOutline" class="FavoriteIcon" onmouseover="UIShowTextTooltip( #DOTA_Friends_AddToFavoritesLabel )" onmouseout="UIHideTextTooltip()" />
							</Panel>
						</Panel>
					</Panel>
				</Panel>
			</Panel>
			<Label id="PendingApprovalLabel" text="#DOTA_Showcase_PendingApproval" onmouseover="UIShowTextTooltip( #DOTA_Showcase_PendingApproval_Tooltip )" onmouseout="UIHideTextTooltip()" />
		</Panel>
		<Panel id="MainEditControls">
			<Panel id="BehaviorStatus" class="HideIfEditing" onactivate="DOTAConductShowBehaviorReport()">
				<Label id="BehaviorSummaryLabel" class="LabelMedium" text="#DOTA_PlayerBehaviorSummary_Popup_Title" />
				<Panel id="ScoresContainer">
					<Panel id="CommunicationScoreSection" class="ScoreSection" onmouseover="UIShowTextTooltip( #DOTA_PlayerBehaviorSummary_Popup_CommunicationScoreTitle )" onmouseout="UIHideTextTooltip()">
						<Panel id="CommunicationScoreImage" class="ScoreImage" />
						<Label id="CommunicationScoreLabel" class="LabelExtraLarge" text="{d:communication_score}" />
					</Panel>
					<Panel id="BehaviorScoreSection" onmouseover="UIShowTextTooltip( #DOTA_PlayerBehaviorSummary_Popup_BehaviorScoreTitle )" onmouseout="UIHideTextTooltip()">
						<Panel id="BehaviorScoreImage" class="ScoreImage" />
						<Label id="BehaviorScoreLabel" class="LabelExtraLarge" text="{d:behavior_score}" />
					</Panel>
				</Panel>
			</Panel>
			<Button id="UndoButton" class="ShowIfEditing ButtonPrimary LightGrey Large" onactivate="DOTAShowcaseUndo( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Undo_Title&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/undo.vsvg" />
			</Button>
			<Button id="GridSnapButton" class="ShowIfEditing ButtonPrimary LightGrey Large" onactivate="DOTAShowcaseToggleDefaultGridSnap( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_GridSnap_Title&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/topbar/guides_png.vtex" />
			</Button>
			<Button id="AddItemButton" class="ShowIfEditing ButtonPrimary LightGrey Large" onactivate="DOTAShowcaseAddNewItem()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_AddItem_Title&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/plus.vsvg" />
			</Button>
			<Button id="ChooseBackgroundButton" class="ShowIfEditing ButtonPrimary LightGrey Large" onactivate="DOTAShowcaseChooseBackground()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_ChooseBackground_Title&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/loading_screens.vsvg" />
			</Button>
			<Button id="ClearAllButton" class="ShowIfEditing ButtonPrimary LightGrey Large" onactivate="DOTAShowcaseClearAll()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_ClearAll_Title&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/exit_circle_psd.vtex" />
			</Button>
			<Panel class="ControlDivider ShowIfEditing" />
			<TextButton class="ShowIfEditing SaveChangesButton NavButton ButtonPrimary Blue Large" text="#DOTA_Showcase_Save" onactivate="DOTAShowcaseStopEditing( true )" />
			<TextButton class="ShowIfEditing CancelButton NavButton ButtonPrimary DarkGrey Large" text="#DOTA_Showcase_Cancel" onactivate="DOTAShowcaseStopEditing( false )" />
			<TextButton id="EditProfileShowcaseButton" class="HideIfEditing EditShowcaseButton NavButton ButtonPrimary LightGrey Large" text="#DOTA_Showcase_EditProfile" onactivate="DOTAShowcaseStartEditing()" />
		</Panel>
		<Panel class="SaveInProgressIndicator">
			<Panel class="Spinner" />
			<Label text="#DOTA_Showcase_Saving" />
		</Panel>
		<Panel id="ReportControls" class="ShowIfViewingOther">
			<Button id="ReportButton" class="ButtonPrimary DarkGrey" onactivate="DOTAReportShowcase()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Report_Profile&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/flag.vsvg" />
			</Button>
		</Panel>
		<Panel id="ItemEditControls">
			<Button id="LayerButton" onactivate="DOTAShowcaseShowLayerList()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_SelectLayer&apos; )" onmouseout="UIHideTextTooltip()">
				<Panel id="LayerButtonIcon" />
				<Image id="LayerItemImage" />
				<Label class="BodyMedium" text="{s:showcase_item_case_name}" />
				<Label class="BodyMedium" id="LayerButtonItemName" text=" - {s:showcase_item_name}" />
			</Button>
			<Button id="DeleteItemButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemDelete( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_ContextMenu_DeleteItem&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/trash.vsvg" />
			</Button>
			<Button id="FlipHorizontallyButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemFlipHorizontally( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Flip_Horizontally&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/mirror_horizontal.vsvg" />
			</Button>
			<Button id="SendToBackButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemSendToBack( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Send_Back&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/send_to_back.vsvg" />
			</Button>
			<Button id="MoveBackwardButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemMoveBackward( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Move_Back&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/send_backwards.vsvg" />
			</Button>
			<Button id="MoveForwardButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemMoveForward( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Move_Forward&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/send_forwards.vsvg" />
			</Button>
			<Button id="SendToFrontButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemSendToFront( ShowcaseContents )" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Send_Front&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/send_to_front.vsvg" />
			</Button>
			<Button id="CustomizeAppearanceButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseSelectedItemCustomizeAppearance( ShowcaseContents )">
				<Label text="#DOTA_Showcase_Customize_Label" />
			</Button>
			<Button id="MoreOptionsButton" class="ShowIfItemSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseShowMoreOptions()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_More_Options&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/other.vsvg" />
			</Button>
			<Panel class="SliderContainer ShowIfNothingSelected" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Blur&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/blur.vsvg" />
				<Slider id="BackgroundBlurSlider" class="HorizontalSlider" direction="horizontal" />
			</Panel>
			<Panel class="SliderContainer ShowIfNothingSelected" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Darken&apos; )" onmouseout="UIHideTextTooltip()">
				<Image src="s2r://panorama/images/control_icons/24px/brightness.vsvg" />
				<Slider id="BackgroundDimSlider" class="HorizontalSlider" direction="horizontal" />
			</Panel>
			<Button id="ChooseBackgroundButtonSmall" class="ShowIfNothingSelected ButtonPrimary DarkGrey" onactivate="DOTAShowcaseChooseBackground()">
				<Label text="#DOTA_Showcase_PickBackground_Label" />
			</Button>
		</Panel>
		<DOTAShowcaseBudgetProgressBar id="ShowcaseBudgetProgressBar" class="ShowIfEditing" />
	</DOTAShowcasePage>
</root>
`,w=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_shared.vcss_c" />
		<include src="s2r://panorama/styles/dashboard_page_heroes.vcss_c" />
	</styles>
	<DOTAHeroesPage class="DashboardPage" defaultfocus="HeroGrid">
		<Panel id="BanDisplayContainer">
			<Panel id="BanDisplay">
				<Panel class="InfoIcon" onmouseover="UIShowTextTooltip( #DOTA_Hero_Selection_Ban_Roster )" onmouseout="UIHideTextTooltip()" />
				<Label text="#DOTA_Bans" />
				<Panel class="BanEntry">
					<Button class="ClearButton" onactivate="DOTAClearBanHero(1)">
						<Panel class="ClearX" />
					</Button>
					<DOTAHeroImage id="BanHero1" />
					<Panel class="BanOverlay" hittest="false">
						<Panel class="Strikethrough" hittest="false" />
					</Panel>
				</Panel>
				<Panel class="BanEntry">
					<Button class="ClearButton" onactivate="DOTAClearBanHero(2)">
						<Panel class="ClearX" />
					</Button>
					<DOTAHeroImage id="BanHero2" />
					<Panel class="BanOverlay" hittest="false">
						<Panel class="Strikethrough" hittest="false" />
					</Panel>
				</Panel>
				<Panel class="BanEntry">
					<Button class="ClearButton" onactivate="DOTAClearBanHero(3)">
						<Panel class="ClearX" />
					</Button>
					<DOTAHeroImage id="BanHero3" />
					<Panel class="BanOverlay" hittest="false">
						<Panel class="Strikethrough" hittest="false" />
					</Panel>
				</Panel>
				<Panel class="BanEntry">
					<Button class="ClearButton" onactivate="DOTAClearBanHero(4)">
						<Panel class="ClearX" />
					</Button>
					<DOTAHeroImage id="BanHero4" />
					<Panel class="BanOverlay" hittest="false">
						<Panel class="Strikethrough" hittest="false" />
					</Panel>
				</Panel>
			</Panel>
		</Panel>
		<DOTAHeroGridNew id="HeroGrid" />
		<Panel id="DefaultTipAttachment" />
	</DOTAHeroesPage>
</root>
`,T=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/loading_screen_background_image.vcss_c" />
	</styles>
	<DOTALoadingScreenBackgroundImage>
		<Panel id="DefaultImage" />
		<Image id="LoadImage" class="CustomImage" src="s2r://panorama/images/loadingscreens/hs_flying_arrow_loadingscreen/loadingscreen_tga.vtex" scaling="stretch" />
		<Panel id="LoadPanel" />
	</DOTALoadingScreenBackgroundImage>
</root>
`,E=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/battle_pass/spring2021/bp_spring2021_shared.vcss_c" />
		<include src="s2r://panorama/styles/friend_menu.vcss_c" />
		<include src="s2r://panorama/styles/friend_menu_home.vcss_c" />
	</styles>
	<DOTAFriendMenu class="Hidden HideOverwatch" hittest="false">
		<Panel class="LeftRailContain">
			<Panel class="MiniShowcaseContainer">
				<DOTAMiniShowcase id="MiniShowcase" accountid="local" onactivate="DOTAShowShowcasePage( 0 )" />
				<Button id="EditShowcaseButton" class="ButtonPrimary DarkGrey" onactivate="DOTAShowcaseStartEditing( MiniShowcase )">
					<Image id="EditShowcaseLockedImage" src="s2r://panorama/images/events/aghanim/lock_icon_png.vtex" scaling="stretch-to-fit-y-preserve-aspect" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_Showcase_Tooltip_EditLocked );" />
					<Label text="#DOTA_Showcase_EditMini" />
				</Button>
			</Panel>
			<DOTARecentTreasures id="RecentTreasures" />
			<Panel id="FriendsPanelOverwatchNotification">
				<Panel class="OverwatchLogoIcon" />
				<Label class="OverwatchTitle" text="#DOTA_Overwatch_New" />
				<Panel id="OverwatchButtons">
					<Label id="OverwatchReview" text="#DOTA_Overwatch_Review" onactivate="DOTAReviewOverwatch()" />
					<Panel class="OverwatchDismiss" onactivate="DOTADismissOverwatch()" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_Overwatch_Dismiss );" />
				</Panel>
			</Panel>
			<Panel id="FriendsPanelHeader">
				<Panel id="FriendSearch">
					<TextEntry id="FriendSearchTextEntry" placeholder="#DOTA_Friends_SearchPlaceholder" oninputsubmit="" onmovedown="" oncancel="" />
					<Panel id="SearchButton" hittest="false" />
					<Button id="ClearButton" onactivate="DOTAFriendClearSearch()" />
				</Panel>
				<Button id="AddFriend" class="FriendButton" onmouseover="UIShowTextTooltip( #DOTA_Friends_Add_Friend_Tooltip )" onmouseout="UIHideTextTooltip()" onactivate="DOTAShowAddFriendByAccountID();" />
				<ToggleButton id="FilterToggleButton" class="FriendButton" onmouseover="UIShowTextTooltip( #DOTA_Friends_FriendFilter_Tooltip )" onmouseout="UIHideTextTooltip()" onactivate="DOTAFriendsFilterToggled();" />
			</Panel>
			<Panel id="FriendPanelFriendsList" class="FriendsPanelMainArea" sendchildscrolledintoviewevents="true" AllowOversized="1">
				<Panel id="FriendsOpenParties" class="FriendsCategory PlayingOrOpenPartyCategory HideWhenEmpty" sendchildscrolledintoviewevents="true" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_ReadyToPlay" html="true" onactivate="DOTAFriendCategoryClicked( 0 )" />
					<Panel id="PartyList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
					<Panel id="FriendList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="FavoritesPlayingDota" class="FriendsCategory PlayingOrOpenPartyCategory HideWhenEmpty" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_Favorites" html="true" onactivate="DOTAFriendCategoryClicked( 6 )" />
					<Panel id="PartyList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
					<Panel id="FriendList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="FriendsPlayingDota" class="FriendsCategory PlayingOrOpenPartyCategory HideWhenEmpty" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_PlayingDota" html="true" onactivate="DOTAFriendCategoryClicked( 2 )" />
					<Panel id="PartyList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
					<Panel id="FriendList" class="Hidden" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="GuildMembersOnline" class="FriendsCategory PlayingOrOpenPartyCategory HideWhenEmpty" sendchildscrolledintoviewevents="true" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_GuildsCategory_Online" html="true" onactivate="DOTAFriendCategoryClicked( 1 )" />
					<Panel id="FriendList" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="FriendsPending" class="FriendsCategory HideWhenEmpty" sendchildscrolledintoviewevents="true" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_Pending" html="true" onactivate="DOTAFriendCategoryClicked( 4 )" />
					<Panel id="FriendList" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="FriendsOnline" class="FriendsCategory" sendchildscrolledintoviewevents="true" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_Online" html="true" onactivate="DOTAFriendCategoryClicked( 3 )" />
					<Panel id="FriendList" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Panel id="FriendsOffline" class="FriendsCategory Collapsed" sendchildscrolledintoviewevents="true" AllowOversized="1">
					<ToggleButton id="FriendsHeader" text="#DOTA_FriendsCategory_Offline" html="true" onactivate="DOTAFriendCategoryClicked( 5 )" />
					<Panel id="FriendList" sendchildscrolledintoviewevents="true" AllowOversized="1" />
				</Panel>
				<Label id="FriendListEmptyMessage" text="#DOTA_Friends_Empty" />
			</Panel>
		</Panel>
	</DOTAFriendMenu>
</root>
`,D=`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://panorama/styles/showcase/showcase_shared.vcss_c" />
		<include src="s2r://panorama/styles/showcase/mini_showcase.vcss_c" />
	</styles>
	<DOTAMiniShowcase>
		<Panel class="ShowcaseHeaderContainer">
			<Panel class="Header">
				<Panel id="UserDetailsContainer" class="LeftRightFlow">
					<DOTAAvatarImage id="AvatarImage" />
					<Panel class="UserDetails">
						<DOTAUserName id="UserName" />
						<DOTAUserRichPresence id="RichPresence" />
						<Panel id="GiftingLabel" onmouseover="DOTAMiniShowcaseShowTitleTooltip();" onmouseout="UIHideTextTooltip();">
							<Panel id="BPIcon" />
							<Label id="UserTitle" text="{s:player_title}" />
						</Panel>
					</Panel>
				</Panel>
			</Panel>
			<DOTARankBadge id="RankTierContainer" />
		</Panel>
		<AsyncDataPanel class="ShowcaseData" state="{d:showcase_state}" loading-text="#DOTA_Showcase_Loading" error-text="#DOTA_Showcase_LoadFailed" defaultfocus="ShowcaseContents">
			<Panel class="AsyncSuccessContainer ShowcaseMain">
				<DOTAShowcaseContents id="ShowcaseContents" />
				<Panel id="ReportControls">
					<Button id="ReportButton" class="ButtonPrimary DarkGrey" onactivate="DOTAReportMiniShowcase()" onmouseover="UIShowTextTooltip( &apos;#DOTA_Showcase_Tooltip_Report_MiniProfile&apos; )" onmouseout="UIHideTextTooltip()">
						<Image src="s2r://panorama/images/control_icons/24px/flag.vsvg" />
					</Button>
				</Panel>
				<Label id="PendingApprovalLabel" text="#DOTA_Showcase_PendingApproval" onmouseover="UIShowTextTooltip( #DOTA_Showcase_PendingApproval_Tooltip )" onmouseout="UIHideTextTooltip()" />
			</Panel>
		</AsyncDataPanel>
		<Panel id="DPCBadge" onmouseout="UIHideTextTooltip();" onmouseover="UIShowTextTooltip( #DOTA_DPC_TeamSupportLevelPopupText );" onactivate="DOTAShowInternational2026SupportersClub()">
			<Panel id="BannerBG" />
			<Panel class="TeamBadge">
				<DOTAEventCrestImage id="EventLevelIcon" />
			</Panel>
			<Panel id="BadgeGleamContainer">
				<Panel id="BadgeGleam" />
			</Panel>
		</Panel>
	</DOTAMiniShowcase>
</root>
`,O=`"use strict";
/// <reference path="../dota.d.ts" />
/* Called from C++ Code */
function OnPreGameBecameHidden() {
    const preGame = $.GetContextPanel();
    preGame.RemoveClass("StrategyVersusTransition");
    preGame.RemoveClass("VersusOutro");
    preGame.RemoveClass("VersusVisible");
    preGame.RemoveClass("MapLoading");
    preGame.RemoveClass("MapLoadingOutro");
}
/* Called from C++ Code */
function OnPlayerDraftBecameVisible() {
    OnPreGameBecameHidden();
}
/* Called from C++ Code */
function OnStrategyBecameVisible() {
    $.DispatchEvent("DOTAGlobalSceneSetCameraEntity", "PregameBG", "shot_cameraB", 1.0);
}
/* Called from C++ Code */
function OnHeroGridBecameVisible() {
    $.DispatchEvent("DOTAGlobalSceneSetCameraEntity", "PregameBG", "shot_cameraA", 1.0);
}
/* Called from C++ Code */
function ShowVersusScreenV2() {
    const preGame = $.GetContextPanel();
    preGame.AddClass("StrategyVersusTransition");
    $.DispatchEvent("DOTAGlobalSceneSetCameraEntity", "PregameBG", "shot_cameraC", 5.0);
}
/* Called from C++ Code */
function ShowMapLoadingScreen() {
    const preGame = $.GetContextPanel();
    preGame.RemoveClass("StrategyVersusTransition");
    preGame.AddClass("MapLoading");
}
/* Called from C++ Code */
function TransitionFromMapLoadingScreen() {
    const preGame = $.GetContextPanel();
    preGame.AddClass("MapLoadingOutro");
    // Poke the C++ when the transition is finished
    const mapLoadingOutroDuration = 5.0;
    $.Schedule(mapLoadingOutroDuration, function () {
        $.GetContextPanel().MapLoadingOutroFinished();
    });
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZG90YV9odWRfcHJlZ2FtZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL2NvbnRlbnQvZG90YS9wYW5vcmFtYS9zY3JpcHRzL2h1ZC9kb3RhX2h1ZF9wcmVnYW1lLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQSxxQ0FBcUM7QUFPckMsMEJBQTBCO0FBQzFCLFNBQVMscUJBQXFCO0lBRTdCLE1BQU0sT0FBTyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUNwQyxPQUFPLENBQUMsV0FBVyxDQUFFLDBCQUEwQixDQUFFLENBQUM7SUFDbEQsT0FBTyxDQUFDLFdBQVcsQ0FBRSxhQUFhLENBQUUsQ0FBQztJQUNyQyxPQUFPLENBQUMsV0FBVyxDQUFFLGVBQWUsQ0FBRSxDQUFDO0lBQ3ZDLE9BQU8sQ0FBQyxXQUFXLENBQUUsWUFBWSxDQUFFLENBQUM7SUFDcEMsT0FBTyxDQUFDLFdBQVcsQ0FBRSxpQkFBaUIsQ0FBRSxDQUFDO0FBQzFDLENBQUM7QUFFRCwwQkFBMEI7QUFDMUIsU0FBUywwQkFBMEI7SUFFbEMscUJBQXFCLEVBQUUsQ0FBQztBQUN6QixDQUFDO0FBRUQsMEJBQTBCO0FBQzFCLFNBQVMsdUJBQXVCO0lBRS9CLENBQUMsQ0FBQyxhQUFhLENBQUUsZ0NBQWdDLEVBQUUsV0FBVyxFQUFFLGNBQWMsRUFBRSxHQUFHLENBQUUsQ0FBQztBQUN2RixDQUFDO0FBRUQsMEJBQTBCO0FBQzFCLFNBQVMsdUJBQXVCO0lBRS9CLENBQUMsQ0FBQyxhQUFhLENBQUUsZ0NBQWdDLEVBQUUsV0FBVyxFQUFFLGNBQWMsRUFBRSxHQUFHLENBQUUsQ0FBQztBQUN2RixDQUFDO0FBRUQsMEJBQTBCO0FBQzFCLFNBQVMsa0JBQWtCO0lBRTFCLE1BQU0sT0FBTyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUVwQyxPQUFPLENBQUMsUUFBUSxDQUFFLDBCQUEwQixDQUFFLENBQUM7SUFDL0MsQ0FBQyxDQUFDLGFBQWEsQ0FBRSxnQ0FBZ0MsRUFBRSxXQUFXLEVBQUUsY0FBYyxFQUFFLEdBQUcsQ0FBRSxDQUFDO0FBQ3ZGLENBQUM7QUFFRCwwQkFBMEI7QUFDMUIsU0FBUyxvQkFBb0I7SUFFNUIsTUFBTSxPQUFPLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDO0lBQ3BDLE9BQU8sQ0FBQyxXQUFXLENBQUUsMEJBQTBCLENBQUUsQ0FBQztJQUNsRCxPQUFPLENBQUMsUUFBUSxDQUFFLFlBQVksQ0FBRSxDQUFDO0FBQ2xDLENBQUM7QUFFRCwwQkFBMEI7QUFDMUIsU0FBUyw4QkFBOEI7SUFFdEMsTUFBTSxPQUFPLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDO0lBQ3BDLE9BQU8sQ0FBQyxRQUFRLENBQUUsaUJBQWlCLENBQUUsQ0FBQztJQUV0QywrQ0FBK0M7SUFDL0MsTUFBTSx1QkFBdUIsR0FBRyxHQUFHLENBQUM7SUFDcEMsQ0FBQyxDQUFDLFFBQVEsQ0FBRSx1QkFBdUIsRUFBRTtRQUVwQyxDQUFDLENBQUMsZUFBZSxFQUFvQixDQUFDLHVCQUF1QixFQUFFLENBQUM7SUFDakUsQ0FBQyxDQUFFLENBQUM7QUFDTCxDQUFDIn0=
`,k=`<?xml version="1.0" encoding="utf-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24">
<circle fill="#0BAFD0" cx="12" cy="12" r="12"/>
<circle fill="#0A0C0F" cx="12" cy="12" r="10.5"/>
<path fill="#E4F2F6" d="M11.855 8.167V12.863L9.583 14.561H10.315V18.223C6.7 18.291 3.263 19.646 3.263 19.646C5.157 18.274 8.255 17.657 8.255 17.657L7.601 11.5L7.291 11.569V11.197L11.855 8.167ZM11.855 5.756V7.782L7.523 10.772L7.318 9.294L8.208 8.629L8.459 9.794L9.098 9.334V8.032L10.198 7.066L10.415 8.447L11.145 7.873V6.361L11.855 5.756Z"/>
<path fill="#E4F2F6" d="M12.145 8.167L16.709 11.197V11.569L16.399 11.5L15.745 17.657C15.745 17.657 18.843 18.274 20.737 19.646C20.737 19.646 17.3 18.291 13.685 18.223V14.561H14.417L12.145 12.863V8.167ZM12.145 5.756L12.855 6.361V7.873L13.585 8.447L13.801 7.066L14.902 8.032V9.334L15.541 9.794L15.793 8.629L16.682 9.294L16.476 10.772L12.145 7.782V5.756Z"/>
</svg>
`,A=`<?xml version="1.0" encoding="utf-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 114 114">
<rect fill="#ED3B1C" x="0" y="0" width="114" height="114" rx="12" ry="12"/>
<path fill="#FFFFFF" d="M32 23H57C77 23 88 37 88 57C88 77 77 91 57 91H32Z"/>
<path fill="#ED3B1C" d="M41 31H58C75 31 78.5 39 78.5 57C78.5 75 75 83.5 58 83.5H41Z"/>
</svg>
`,j=e({FOLDERS:()=>M,SEASON_EVENT:()=>F,downloadPack:()=>V,folderOf:()=>N,packBackground:()=>R,removeCommand:()=>B,saveFile:()=>P}),M={russian:{file:`pak02_dir.vpk`,folder:`dota_russian`,client:`russian`},english:{file:`pak02_dir.vpk`,folder:`dota_russian`,client:`english`}},N=e=>M[e]||M.russian;function P(e,t){let n=URL.createObjectURL(e),r=document.createElement(`a`);r.href=n,r.download=t,r.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}var F=a(m,S),I=(e,t)=>e?.mode===`dim`?{page:w,dim:e.dim/100*s.max}:e?.mode===`own`&&t?{page:w,video:t}:null,L=(e,t)=>e?.mode===`menu`||e?.mode===`own`?{page:T,video:e.mode===`own`?t:null}:null,R=(e,{clean:t,news:n=null,hero:r={mode:`menu`},event:i=!0,profile:a=!0,profileBg:s=`menu`,friendsClosed:c=!1,valve:l=null,meta:d=null,widgets:f=null,themed:p=null,grid:T={mode:`menu`},loading:j={mode:`off`},hide:M=[],glass:N=null},P=null,F=null,R=null)=>z(o({video:e,dashboard:m,home:h,frontpage:g,widgets:f,theme:p,glass:N,friends:E,miniProfile:D,news:t?{carnival:!1,season:!1}:{carnival:n?.carnival!==!1,season:n?.season!==!1},hero:r?.mode===`off`?null:{page:x,video:r?.mode===`own`?P:null},event:i?S:null,profile:a||s!==`menu`?{page:C,icons:{stratz:k,dotabuff:A},links:!!a,bg:s}:null,grid:I(T,F),loading:L(j,R),hide:M,friendsClosed:!!c,valve:l,contents:_,banners:{carnival:y,season:b},lastmatch:v,meta:d?{...d,origin:location.origin,page:w,pregame:O,logo:k}:null,md5:u})),z=e=>e&&new Blob([e],{type:`application/octet-stream`}),B=()=>i(`${location.origin}/api/catalog/install/bg-remove${n===`en`?`-en`:``}`);async function V(e,{folder:t,delivery:n,onProgress:r}){let i=N(t);return n!==`command`&&n!==`installer`?(P(e,i.file),null):{command:await p(`bg`,new Uint8Array(await e.arrayBuffer()),r),remove:B()}}export{P as a,R as i,j as n,p as o,N as r,u as s,F as t};