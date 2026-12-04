
"""
assets.py — API routes for Hardware Assets, Employees, and Network Information
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from .database import get_db
from . import models, schemas

router = APIRouter(tags=["Assets & Employees"])


# ---------------------------------------------------------------------------
# ID GENERATORS
# ---------------------------------------------------------------------------

def generate_asset_id(db: Session) -> str:
    count = db.query(models.HardwareAsset).count()
    return f"AST-{str(count + 1).zfill(3)}"


def generate_employee_id(db: Session) -> str:
    count = db.query(models.Employee).count()
    return f"EMP-{str(count + 1).zfill(3)}"


def generate_net_id(db: Session) -> str:
    count = db.query(models.NetworkInfo).count()
    return f"NET-{str(count + 1).zfill(3)}"


# ---------------------------------------------------------------------------
# HARDWARE ASSETS ROUTES
# ---------------------------------------------------------------------------

@router.get(
    "/hardware-assets",
    response_model=list[schemas.HardwareAssetOut],
    summary="List hardware assets",
)
def list_hardware_assets(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.HardwareAsset)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.HardwareAsset.asset_id.ilike(search_term),
                models.HardwareAsset.device_type.ilike(search_term),
                models.HardwareAsset.assigned_employee.ilike(search_term),
            )
        )

    return query.order_by(models.HardwareAsset.id.desc()).all()


@router.post(
    "/hardware-assets",
    response_model=schemas.HardwareAssetOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add a hardware asset",
)
def create_hardware_asset(
    payload: schemas.HardwareAssetCreate,
    db: Session = Depends(get_db),
):
    asset = models.HardwareAsset(
        asset_id=generate_asset_id(db),
        **payload.model_dump()
    )

    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.patch(
    "/hardware-assets/{asset_id}",
    response_model=schemas.HardwareAssetOut,
    summary="Update a hardware asset",
)
def update_hardware_asset(
    asset_id: str,
    payload: schemas.HardwareAssetUpdate,
    db: Session = Depends(get_db),
):
    asset = db.query(models.HardwareAsset).filter(
        models.HardwareAsset.asset_id == asset_id
    ).first()

    if not asset:
        raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")

    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")

    if "device_type" in update_data and update_data["device_type"] is None:
        raise HTTPException(status_code=422, detail="device_type cannot be empty")

    for field, value in update_data.items():
        setattr(asset, field, value)

    db.commit()
    db.refresh(asset)
    return asset


@router.delete(
    "/hardware-assets/{asset_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a hardware asset",
)
def delete_hardware_asset(
    asset_id: str,
    db: Session = Depends(get_db),
):
    asset = db.query(models.HardwareAsset).filter(
        models.HardwareAsset.asset_id == asset_id
    ).first()

    if not asset:
        raise HTTPException(status_code=404, detail=f"Asset {asset_id} not found")

    db.delete(asset)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# EMPLOYEES ROUTES
# ---------------------------------------------------------------------------

@router.get(
    "/employees",
    response_model=list[schemas.EmployeeOut],
    summary="List employees",
)
def list_employees(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Employee)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.Employee.employee_id.ilike(search_term),
                models.Employee.name.ilike(search_term),
                models.Employee.department.ilike(search_term),
                models.Employee.assigned_asset.ilike(search_term),
            )
        )

    return query.order_by(models.Employee.id.desc()).all()


@router.post(
    "/employees",
    response_model=schemas.EmployeeOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add an employee",
)
def create_employee(
    payload: schemas.EmployeeCreate,
    db: Session = Depends(get_db),
):
    employee = models.Employee(
        employee_id=generate_employee_id(db),
        **payload.model_dump()
    )

    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee


@router.patch(
    "/employees/{employee_id}",
    response_model=schemas.EmployeeOut,
    summary="Update an employee",
)
def update_employee(
    employee_id: str,
    payload: schemas.EmployeeUpdate,
    db: Session = Depends(get_db),
):
    employee = db.query(models.Employee).filter(
        models.Employee.employee_id == employee_id
    ).first()

    if not employee:
        raise HTTPException(status_code=404, detail=f"Employee {employee_id} not found")

    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No update data provided")

    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)
    return employee


@router.delete(
    "/employees/{employee_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an employee",
)
def delete_employee(
    employee_id: str,
    db: Session = Depends(get_db),
):
    employee = db.query(models.Employee).filter(
        models.Employee.employee_id == employee_id
    ).first()

    if not employee:
        raise HTTPException(status_code=404, detail=f"Employee {employee_id} not found")

    db.delete(employee)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# NETWORK INFORMATION ROUTES
# ---------------------------------------------------------------------------

@router.get(
    "/network-info",
    response_model=list[schemas.NetworkInfoOut],
    summary="List network device info",
)
def list_network_info(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.NetworkInfo)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.NetworkInfo.net_id.ilike(search_term),
                models.NetworkInfo.device_name.ilike(search_term),
                models.NetworkInfo.ip_address.ilike(search_term),
                models.NetworkInfo.mac_address.ilike(search_term),
            )
        )

    return query.order_by(models.NetworkInfo.id.desc()).all()


@router.post(
    "/network-info",
    response_model=schemas.NetworkInfoOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add network device info",
)
def create_network_info(
    payload: schemas.NetworkInfoCreate,
    db: Session = Depends(get_db),
):
    net_info = models.NetworkInfo(
        net_id=generate_net_id(db),
        **payload.model_dump()
    )

    db.add(net_info)
    db.commit()
    db.refresh(net_info)
    return net_info


@router.patch(
    "/network-info/{net_id}",
    response_model=schemas.NetworkInfoOut,
    summary="Update network device info",
)
def update_network_info(
    net_id: str,
    payload: schemas.NetworkInfoUpdate,
    db: Session = Depends(get_db),
):
    net_info = db.query(models.NetworkInfo).filter(
        models.NetworkInfo.net_id == net_id
    ).first()

    if not net_info:
        raise HTTPException(
            status_code=404,
            detail=f"Network record {net_id} not found"
        )

    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided"
        )

    for field, value in update_data.items():
        setattr(net_info, field, value)

    db.commit()
    db.refresh(net_info)
    return net_info


@router.delete(
    "/network-info/{net_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete network device info",
)
def delete_network_info(
    net_id: str,
    db: Session = Depends(get_db),
):
    net_info = db.query(models.NetworkInfo).filter(
        models.NetworkInfo.net_id == net_id
    ).first()

    if not net_info:
        raise HTTPException(
            status_code=404,
            detail=f"Network record {net_id} not found"
        )

    db.delete(net_info)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
