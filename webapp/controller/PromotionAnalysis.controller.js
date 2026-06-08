sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
  "use strict";

  return Controller.extend("zpromo.controller.PromotionAnalysis", {
    onInit: function () {
      this.getOwnerComponent().getRouter()
        .getRoute("RoutePromotionAnalysis")
        .attachPatternMatched(this._onRouteMatched, this);
    },

    onNavBack: function () {
      this.getOwnerComponent().getRouter().navTo("RouteView1");
    },

    onRefresh: function () {
      MessageToast.show("Analysis refreshed");
    },

    onOfferIdPress: function (oEvent) {
      var oOffer = oEvent.getSource().getBindingContext("analysis").getObject();
      oOffer.parentPromotionId = this.getView().getModel("analysis").getProperty("/id");
      this.getOwnerComponent().setModel(new JSONModel(Object.assign({}, oOffer)), "selectedOfferDetail");
      this.getOwnerComponent().getRouter().navTo("RouteOfferDetail", {
        offerId: oOffer.id
      });
    },

    _onRouteMatched: function (oEvent) {
      var sOfferId = oEvent.getParameter("arguments").offerId;
      var oOffer = this._findOffer(sOfferId);
      this.getView().setModel(new JSONModel(this._buildAnalysis(oOffer)), "analysis");
    },

    _findOffer: function (sOfferId) {
      var oSelected = this.getOwnerComponent().getModel("selectedPromotion");
      var oSelectedData = oSelected && oSelected.getData();
      var oData = this.getOwnerComponent().getModel("promotionData");
      var aOffers = oData && oData.getProperty("/offers") || [];

      return oSelectedData && oSelectedData.id === sOfferId
        ? oSelectedData
        : aOffers.filter(function (oOffer) { return oOffer.id === sOfferId; })[0] || {};
    },

    _buildAnalysis: function (oOffer) {
      var sCategory = oOffer.category || "Promotion";

      return {
        id: oOffer.id,
        title: oOffer.title || "Promotion Analysis",
        subtitle: (oOffer.id || "") + " - " + (oOffer.status || ""),
        category: sCategory,
        filters: {
          channel: "Store",
          startDate: "2026-08-01",
          endDate: "2026-08-18",
          view: "Base"
        },
        kpis: {
          sales: 92,
          profit: 84,
          margin: 78,
          vendorFundsSettled: 68,
          averageBasket: 8.63,
          compliance: 93
        },
        summary: {
          offers: 8,
          projectedSales: "1,370,793.00",
          actualSales: "876,894.30"
        },
        rows: this._buildRows(sCategory)
      };
    },

    _buildRows: function (sCategory) {
      var sPrefix = sCategory === "Coffee" ? "Cafe" : sCategory;
      return [
        this._row("622", "Buy Pastries Get " + sPrefix + " @15% Off", "Success", "Success", "Success", 100),
        this._row("623", "Buy Pastries Get " + sPrefix + " @25% Off wCard", "Success", "Success", "Success", 100),
        this._row("624", "Standard " + sPrefix + " Offer", "Success", "Success", "Success", 100),
        this._row("625", sPrefix + " Vanilla Latte Special", "Success", "Success", "Success", 100),
        this._row("626", sPrefix + " Mocha Delight", "Error", "Error", "Success", 100),
        this._row("627", sPrefix + " French Vanilla Sugar Free", "Error", "Success", "Error", 40),
        this._row("629", sPrefix + " French Vanilla (10 pack) wCard", "Success", "Success", "Success", 100),
        this._row("630", sPrefix + " Hazelnut Belgian (10 Pack) BOGO", "Success", "Success", "Success", 100)
      ];
    },

    _row: function (sId, sName, sOfferState, sInventoryState, sComplianceState, iPct) {
      return {
        id: sId,
        name: sName,
        startDate: "01/08/2026",
        endDate: "18/08/2026",
        channel: "Display: In-Store",
        campaign: "August Campaign",
        location: "All Banners",
        projectedSales: Number((138000 + iPct * 1350).toFixed(2)),
        actualSales: Number((98000 + iPct * 980).toFixed(2)),
        basketLift: Number((8 + iPct / 20).toFixed(1)),
        offerState: sOfferState,
        inventoryState: sInventoryState,
        complianceState: sComplianceState,
        compliancePct: iPct
      };
    }
  });
});
