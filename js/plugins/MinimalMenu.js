/*:
 * @target MZ
 * @plugindesc Minimal menu, adds Load to pause menu, disables click effect & auto-dash.
 */
(() => {
    // 1. Hide HP/MP/Status and Gold windows in the pause menu
    const _Scene_Menu_create = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function() {
        _Scene_Menu_create.call(this);
        if (this._statusWindow) this._statusWindow.hide();
        if (this._goldWindow) this._goldWindow.hide();
    };

    // 2. Keep only Volume controls in Options (hides Always Dash & Command Remember)
    Window_Options.prototype.addGeneralOptions = function() {};

    // 3. Center the in-game pause menu window (and adjust height for the new Load button)
    const _Scene_Menu_commandWindowRect = Scene_Menu.prototype.commandWindowRect;
    if (_Scene_Menu_commandWindowRect) {
        Scene_Menu.prototype.commandWindowRect = function() {
            const rect = _Scene_Menu_commandWindowRect.call(this);
            rect.x = (Graphics.boxWidth - rect.width) / 2;
            rect.y = (Graphics.boxHeight - rect.height) / 2;
            return rect;
        };
    }

    // 4. Hide character sprites on the Save and Load screens
    Window_SavefileList.prototype.drawPartyCharacters = function() {};

    // 5. Disable the white click/tap destination effect on the map
    Sprite_Destination.prototype.update = function() {
        Sprite.prototype.update.call(this);
        this.visible = false;
    };

    // 6. Stop click/tap movement from dashing (always use normal walking speed)
    Game_Player.prototype.updateDashing = function() {
        this._dashing = false;
    };

    // 7. Add "Load" command to the in-game pause menu (placed right after Save)
    const _Window_MenuCommand_addSaveCommand = Window_MenuCommand.prototype.addSaveCommand;
    Window_MenuCommand.prototype.addSaveCommand = function() {
        _Window_MenuCommand_addSaveCommand.call(this);
        const loadEnabled = DataManager.isAnySavefileExists();
        this.addCommand(TextManager.continue_, "load", loadEnabled);
    };

    // Connect the "load" command to Scene_Load
    const _Scene_Menu_createCommandWindow = Scene_Menu.prototype.createCommandWindow;
    Scene_Menu.prototype.createCommandWindow = function() {
        _Scene_Menu_createCommandWindow.call(this);
        this._commandWindow.setHandler("load", this.commandLoad.bind(this));
    };

    Scene_Menu.prototype.commandLoad = function() {
        SceneManager.push(Scene_Load);
    };
})();