sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
  "use strict";

  var MONTH_WIDTH_REM = 8.5;
  var MONTHS = [
    "January 2024", "February 2024", "March 2024", "April 2024",
    "May 2024", "June 2024", "July 2024", "August 2024"
  ];

  var PLAN_ROWS = [
    {
      categoryId: "National Events",
      channel: "All Banners",
      rowClass: "promoPlanLeftCell promoPlanRowNational",
      events: [
        event("NE-001", "Winter School Holiday", 0.0, 0.9, "blue", "National Events")
      ]
    },
    {
      categoryId: "Campaigns",
      channel: "All Banners",
      rowClass: "promoPlanLeftCell promoPlanRowCampaign",
      events: [
        event("CA-101", "Snowy January", 0.0, 4.4, "red", "Campaigns"),
        event("CA-102", "February Madness", 4.4, 2.2, "green", "Campaigns")
      ]
    },
    {
      categoryId: "Themes",
      channel: "Express Stores",
      rowClass: "promoPlanLeftCell promoPlanRowTheme",
      events: [
        event("TH-201", "New Year", 0.0, 1.45, "gray", "Themes"),
        event("TH-202", "Winter Sports", 1.45, 2.0, "blue", "Themes"),
        event("TH-203", "Getting Fit Again", 3.45, 1.65, "gray", "Themes")
      ]
    },
    {
      categoryId: "Themes",
      channel: "Supermarkets",
      rowClass: "promoPlanLeftCell promoPlanRowTheme",
      events: [
        event("TH-301", "New Year Start", 0.0, 1.0, "orange", "Themes"),
        event("TH-302", "TBD", 1.0, 1.0, "yellow", "Themes"),
        event("TH-303", "Italian Week", 2.0, 1.0, "orange", "Themes"),
        event("TH-304", "TBD", 3.0, 1.0, "yellow", "Themes"),
        event("TH-305", "Bakery", 4.0, 1.0, "orange", "Themes")
      ]
    },
    {
      categoryId: "Tactic",
      channel: "In-Store",
      tactic: "In-Store",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-401", "Weekly Pool", 0.0, 1.95, "green", "In-Store")
      ]
    },
    {
      categoryId: "Tactic",
      channel: "Insert",
      tactic: "Insert",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-501", "Weekly Pool", 0.0, 1.95, "green", "Insert"),
        event("TA-502", "Bi-weekly Pool", 1.95, 2.0, "orange", "Insert"),
        event("TA-503", "Weekly Flyer", 3.95, 0.65, "green", "Insert")
      ]
    },
    {
      categoryId: "Tactic",
      channel: "Flyer",
      tactic: "Flyer",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-601", "Flyer", 0.0, 1.0, "yellow", "Flyer"),
        event("TA-602", "Bi-weekly Pool", 3.95, 1.55, "orange", "Flyer")
      ]
    },
    {
      categoryId: "No tactic",
      channel: "All Banners",
      tactic: "No tactic",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-701", "Bi-weekly Pool", 0.0, 1.95, "orange", "No tactic"),
        event("TA-702", "Weekly Pool", 1.0, 1.0, "green", "No tactic"),
        event("TA-703", "Bi-weekly Pool", 1.95, 2.0, "orange", "No tactic"),
        event("TA-704", "Weekly Pool", 3.95, 1.0, "green", "No tactic"),
        event("TA-705", "Weekly Pool", 4.95, 1.0, "green", "No tactic"),
        event("TA-706", "Bi-weekly Pool", 5.95, 1.2, "orange", "No tactic")
      ]
    },
    {
      categoryId: "No tactic",
      channel: "All Banners",
      tactic: "No tactic",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-801", "Weekly Pool", 0.0, 1.95, "green", "No tactic"),
        event("TA-802", "Weekly Pool", 1.95, 1.0, "green", "No tactic"),
        event("TA-803", "Weekly Pool", 2.95, 1.0, "green", "No tactic"),
        event("TA-804", "Weekly Pool", 5.95, 1.0, "green", "No tactic")
      ]
    },
    {
      categoryId: "",
      channel: "",
      tactic: "No tactic",
      rowClass: "promoPlanLeftCell promoPlanRowTactic",
      events: [
        event("TA-901", "Bi-weekly Pool", 0.0, 1.95, "orange")
      ]
    }
  ];

  function event(sId, sTitle, fStart, fDuration, sColor, sCategory) {
    return {
      id: sId,
      title: sTitle,
      start: fStart,
      duration: fDuration,
      color: sColor,
      category: sCategory || "Campaign",
      status: "Planned",
      statusState: "Information"
    };
  }

  function containsValue(sValue, sFilter) {
    return !sFilter || String(sValue || "").toLowerCase().indexOf(String(sFilter).toLowerCase()) > -1;
  }

  return Controller.extend("zpromo.controller.View1", {
    onInit: function () {
      this._oPromoModel = new JSONModel({
        variant: "Standard",
        periodLabel: "2024",
        viewMode: "Months",
        displayMode: "calendar",
        filtersVisible: true,
        visibleEvents: 0,
        selectedOfferId: "",
        monthWidth: MONTH_WIDTH_REM + "rem",
        offerColumnWidth: "25rem",
        timelineWidth: (MONTH_WIDTH_REM * MONTHS.length) + "rem",
        months: MONTHS.map(function (sMonth) {
          return { name: sMonth };
        }),
        filters: {
          year: "2024",
          name: "",
          tactic: ""
        },
        rows: this._prepareRows(PLAN_ROWS),
        filteredRows: []
      });

      this.getView().setModel(this._oPromoModel, "promo");
      this._syncPromotionData();
      this.onSearch();
    },

    onSearch: function () {
      var oData = this._oPromoModel.getData();
      var oFilters = oData.filters;

      var aFilteredRows = oData.rows.map(function (oRow) {
        var bTactic = !oFilters.tactic || oRow.tactic === oFilters.tactic;
        var aEvents = oRow.events.filter(function (oEvent) {
          return bTactic &&
            containsValue(oEvent.title, oFilters.name);
        });

        if (!aEvents.length) {
          return null;
        }

        var oFilteredRow = Object.assign({}, oRow);
        oFilteredRow.events = aEvents;
        oFilteredRow.segments = this._buildSegments(aEvents);
        return oFilteredRow;
      }, this).filter(Boolean);

      this._oPromoModel.setProperty("/filteredRows", aFilteredRows);
      this._oPromoModel.setProperty("/visibleEvents", this._flattenEvents(aFilteredRows).length);
      this._syncPromotionData();
    },

    onToggleFilters: function () {
      var bVisible = this._oPromoModel.getProperty("/filtersVisible");
      this._oPromoModel.setProperty("/filtersVisible", !bVisible);
    },

    onDisplayModeChange: function (oEvent) {
      var sKey = oEvent.getParameter("key");
      this._oPromoModel.setProperty("/displayMode", sKey);
      MessageToast.show("Display: " + sKey);
    },

    onViewModeChange: function (oEvent) {
      var sKey = oEvent.getSource().getSelectedKey();
      this._oPromoModel.setProperty("/viewMode", sKey);
      MessageToast.show("View: " + sKey);
    },

    onCampaignBarPress: function (oEvent) {
      var oEventData = oEvent.getSource().getBindingContext("promo").getObject();
      this.getOwnerComponent().setModel(new JSONModel(Object.assign({}, oEventData)), "selectedPromotion");
      this.getOwnerComponent().getRouter().navTo("RoutePromotionAnalysis", {
        offerId: oEventData.id
      });
    },

    _prepareRows: function (aRows) {
      return aRows.map(function (oRow) {
        var oPrepared = Object.assign({}, oRow);
        oPrepared.events = (oRow.events || []).map(function (oEvent) {
          return Object.assign({}, oEvent, {
            barLabel: oEvent.title
          });
        });
        oPrepared.segments = this._buildSegments(oPrepared.events);
        return oPrepared;
      }, this);
    },

    _buildSegments: function (aEvents) {
      var fCursor = 0;
      var aSegments = [];

      (aEvents || []).sort(function (a, b) {
        return a.start - b.start;
      }).forEach(function (oEvent) {
        if (oEvent.start > fCursor) {
          aSegments.push({
            isSpacer: true,
            isBar: false,
            width: ((oEvent.start - fCursor) * MONTH_WIDTH_REM) + "rem"
          });
        }

        aSegments.push(Object.assign({}, oEvent, {
          isSpacer: false,
          isBar: true,
          width: Math.max(3.5, oEvent.duration * MONTH_WIDTH_REM - 0.12) + "rem",
          buttonType: "Transparent"
        }));

        fCursor = oEvent.start + oEvent.duration;
      });

      return aSegments;
    },

    _flattenEvents: function (aRows) {
      return (aRows || []).reduce(function (aAll, oRow) {
        return aAll.concat(oRow.events || []);
      }, []);
    },

    _syncPromotionData: function () {
      this.getOwnerComponent().setModel(new JSONModel({
        offers: this._flattenEvents(this._oPromoModel.getProperty("/rows") || [])
      }), "promotionData");
    }
  });
});
