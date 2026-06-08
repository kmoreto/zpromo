sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
  "use strict";

  return Controller.extend("zpromo.controller.OfferDetail", {
    onInit: function () {
      this.getOwnerComponent().getRouter()
        .getRoute("RouteOfferDetail")
        .attachPatternMatched(this._onRouteMatched, this);
    },

    onNavBack: function () {
      var oOffer = this.getOwnerComponent().getModel("selectedOfferDetail");
      var sBackId = oOffer && oOffer.getProperty("/parentPromotionId");
      this.getOwnerComponent().getRouter().navTo("RoutePromotionAnalysis", {
        offerId: sBackId || "CA-101"
      });
    },

    _onRouteMatched: function (oEvent) {
      var sOfferId = oEvent.getParameter("arguments").offerId;
      var oSelected = this.getOwnerComponent().getModel("selectedOfferDetail");
      var oData = oSelected && oSelected.getData();

      if (!oData || oData.id !== sOfferId) {
        oData = this._mockOffer(sOfferId);
      }

      this.getView().setModel(new JSONModel(this._decorateOffer(oData)), "offer");
    },

    _decorateOffer: function (oOffer) {
      var oDecorated = Object.assign({}, oOffer);
      oDecorated.parentPromotionId = oOffer.parentPromotionId || "CA-101";
      oDecorated.stores = [
        { id: "1023", store: "Sao Paulo Flagship", region: "Southeast", projected: 42800, actual: 45120, execution: "On Track", state: "Success" },
        { id: "1187", store: "Campinas Center", region: "Southeast", projected: 31200, actual: 28940, execution: "Watch", state: "Warning" },
        { id: "1304", store: "Rio de Janeiro Barra", region: "Southeast", projected: 38600, actual: 40110, execution: "On Track", state: "Success" },
        { id: "1442", store: "Goiania Norte", region: "Central", projected: 22100, actual: 16200, execution: "At Risk", state: "Error" }
      ];
      return oDecorated;
    },

    _mockOffer: function (sOfferId) {
      return {
        id: sOfferId,
        name: "Offer " + sOfferId,
        startDate: "01/08/2026",
        endDate: "18/08/2026",
        channel: "Display: In-Store",
        campaign: "August Campaign",
        location: "All Banners",
        projectedSales: 254000,
        actualSales: 196000,
        basketLift: 11.5,
        offerState: "Success",
        inventoryState: "Success",
        complianceState: "Success",
        compliancePct: 93
      };
    }
  });
});
